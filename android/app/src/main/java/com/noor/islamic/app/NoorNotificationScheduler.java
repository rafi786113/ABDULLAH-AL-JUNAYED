package com.noor.islamic.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

public final class NoorNotificationScheduler {

    public static final String ACTION_FIRE_SALAH = "com.noor.islamic.app.ACTION_FIRE_SALAH";
    public static final String ACTION_FIRE_QURAN_MORNING = "com.noor.islamic.app.ACTION_FIRE_QURAN_MORNING";
    public static final String ACTION_FIRE_QURAN_NIGHT = "com.noor.islamic.app.ACTION_FIRE_QURAN_NIGHT";
    public static final String ACTION_FIRE_TEST = "com.noor.islamic.app.ACTION_FIRE_TEST";
    public static final String ACTION_DAILY_RESCHEDULE = "com.noor.islamic.app.ACTION_DAILY_RESCHEDULE";

    public static final String EXTRA_PRAYER_KEY = "prayer_key";
    public static final String EXTRA_IS_ADVANCE = "is_advance";
    public static final String EXTRA_ADVANCE_MIN = "advance_min";
    public static final String EXTRA_DAY_STAMP = "day_stamp";
    public static final String EXTRA_PRAYER_TIME_LABEL = "prayer_time_label";
    public static final String EXTRA_TEST_SLOT = "test_slot";

    private static final int RC_SALAH_BASE = 2001; // 2001..2005
    private static final int RC_QURAN_MORNING = 2006;
    private static final int RC_QURAN_NIGHT = 2007;
    private static final int RC_DAILY_ROLLOVER = 2008;
    private static final int RC_ADVANCE_BASE = 2101; // 2101..2105
    private static final int RC_TEST = 2201;
    private static final int JOB_RESCHEDULE_ID = 3100;

    private static final int[] PRAYER_TIME_INDICES = {0, 2, 3, 4, 5}; // fajr, dhuhr, asr, maghrib, isha

    private NoorNotificationScheduler() {}

    public static boolean canScheduleExactAlarms(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true;
        try {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            return am != null && am.canScheduleExactAlarms();
        } catch (Exception ignored) {
            return false;
        }
    }

    public static synchronized void scheduleAll(Context context) {
        Context appCtx = context.getApplicationContext();
        NoorNotificationChannels.ensureChannels(appCtx);

        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        long nowMs = System.currentTimeMillis();
        ResolvedScheduleContext ctx = resolveContext(cfg, nowMs);

        boolean salahMaster = cfg.optBoolean("salahMasterEnabled", true);
        JSONObject prayersObj = cfg.optJSONObject("prayers");

        for (int i = 0; i < NoorNotificationStore.SALAH_KEYS.length; i++) {
            String key = NoorNotificationStore.SALAH_KEYS[i];
            int timeIdx = PRAYER_TIME_INDICES[i];
            JSONObject pCfg = prayersObj != null ? prayersObj.optJSONObject(key) : null;
            boolean enabled = salahMaster && (pCfg == null || pCfg.optBoolean("enabled", true));

            if (!enabled) {
                cancelAlarm(appCtx, RC_SALAH_BASE + i, ACTION_FIRE_SALAH, key, false);
                cancelAlarm(appCtx, RC_ADVANCE_BASE + i, ACTION_FIRE_SALAH, key, true);
                continue;
            }

            TriggerSlot exactSlot = computeNextPrayerTrigger(
                appCtx, ctx, key, timeIdx, 0, nowMs
            );
            Intent exactIntent = buildSalahIntent(appCtx, key, false, 0, exactSlot.dayStamp, exactSlot.prayerTimeFormatted);
            scheduleAlarmAt(appCtx, RC_SALAH_BASE + i, exactSlot.triggerMs, exactIntent);

            int advMin = pCfg != null ? pCfg.optInt("advanceMinutes", 0) : 0;
            if (advMin > 0) {
                TriggerSlot advSlot = computeNextPrayerTrigger(
                    appCtx, ctx, key + "_adv", timeIdx, advMin, nowMs
                );
                Intent advIntent = buildSalahIntent(appCtx, key, true, advMin, advSlot.dayStamp, advSlot.prayerTimeFormatted);
                scheduleAlarmAt(appCtx, RC_ADVANCE_BASE + i, advSlot.triggerMs, advIntent);
            } else {
                cancelAlarm(appCtx, RC_ADVANCE_BASE + i, ACTION_FIRE_SALAH, key, true);
            }
        }

        // Module 2A: Morning Quran Reminder (dynamic Fajr + delayMinutes)
        JSONObject qm = cfg.optJSONObject("quranMorning");
        boolean qmEnabled = qm == null || qm.optBoolean("enabled", true);
        if (qmEnabled) {
            int delayMin = qm != null ? Math.max(1, Math.min(180, qm.optInt("delayMinutes", 15))) : 15;
            TriggerSlot qmSlot = computeNextMorningQuranTrigger(appCtx, ctx, delayMin, nowMs);
            Intent qmIntent = new Intent(appCtx, NoorNotificationReceiver.class);
            qmIntent.setAction(ACTION_FIRE_QURAN_MORNING);
            qmIntent.putExtra(EXTRA_DAY_STAMP, qmSlot.dayStamp);
            qmIntent.putExtra(EXTRA_PRAYER_TIME_LABEL, qmSlot.prayerTimeFormatted);
            scheduleAlarmAt(appCtx, RC_QURAN_MORNING, qmSlot.triggerMs, qmIntent);
        } else {
            cancelAlarm(appCtx, RC_QURAN_MORNING, ACTION_FIRE_QURAN_MORNING, null, false);
        }

        // Module 2B: Night Quran Reminder (default 22:00 local time)
        JSONObject qn = cfg.optJSONObject("quranNight");
        boolean qnEnabled = qn == null || qn.optBoolean("enabled", true);
        if (qnEnabled) {
            int hour = qn != null ? Math.max(0, Math.min(23, qn.optInt("hour", 22))) : 22;
            int minute = qn != null ? Math.max(0, Math.min(59, qn.optInt("minute", 0))) : 0;
            TriggerSlot qnSlot = computeNextFixedTimeTrigger(appCtx, ctx.timeZone, "quran_night", hour, minute, nowMs);
            Intent qnIntent = new Intent(appCtx, NoorNotificationReceiver.class);
            qnIntent.setAction(ACTION_FIRE_QURAN_NIGHT);
            qnIntent.putExtra(EXTRA_DAY_STAMP, qnSlot.dayStamp);
            scheduleAlarmAt(appCtx, RC_QURAN_NIGHT, qnSlot.triggerMs, qnIntent);
        } else {
            cancelAlarm(appCtx, RC_QURAN_NIGHT, ACTION_FIRE_QURAN_NIGHT, null, false);
        }

        // Midnight maintenance rollover alarm at 00:05 in target timezone
        Calendar rollover = Calendar.getInstance(ctx.timeZone);
        rollover.setTimeInMillis(nowMs);
        rollover.add(Calendar.DAY_OF_YEAR, 1);
        rollover.set(Calendar.HOUR_OF_DAY, 0);
        rollover.set(Calendar.MINUTE, 5);
        rollover.set(Calendar.SECOND, 0);
        rollover.set(Calendar.MILLISECOND, 0);
        Intent rolloverIntent = new Intent(appCtx, NoorNotificationReceiver.class);
        rolloverIntent.setAction(ACTION_DAILY_RESCHEDULE);
        scheduleInexactOrExact(appCtx, RC_DAILY_ROLLOVER, rollover.getTimeInMillis(), rolloverIntent, false);

        ensureMaintenanceJob(appCtx);
    }

    public static void scheduleTestNotification(Context context, String slotType, int delaySeconds) {
        Context appCtx = context.getApplicationContext();
        NoorNotificationChannels.ensureChannels(appCtx);
        String safeSlot = (slotType == null || slotType.trim().isEmpty()) ? "fajr" : slotType.trim().toLowerCase(Locale.ENGLISH);

        if (delaySeconds <= 0) {
            NoorNotificationReceiver.dispatchTestImmediate(appCtx, safeSlot);
            return;
        }
        long triggerMs = System.currentTimeMillis() + (long) delaySeconds * 1000L;
        Intent intent = new Intent(appCtx, NoorNotificationReceiver.class);
        intent.setAction(ACTION_FIRE_TEST);
        intent.putExtra(EXTRA_TEST_SLOT, safeSlot);
        scheduleAlarmAt(appCtx, RC_TEST, triggerMs, intent);
    }

    public static JSONObject getScheduledSummaryJson(Context context) {
        Context appCtx = context.getApplicationContext();
        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        long nowMs = System.currentTimeMillis();
        ResolvedScheduleContext ctx = resolveContext(cfg, nowMs);

        JSONObject result = new JSONObject();
        try {
            result.put("timezoneId", ctx.timeZone.getID());
            result.put("cityName", ctx.cityName);
            result.put("countryName", ctx.countryName);
            result.put("salahMasterEnabled", cfg.optBoolean("salahMasterEnabled", true));
            result.put("canScheduleExactAlarms", canScheduleExactAlarms(appCtx));
            result.put("methodId", cfg.optJSONObject("calculation") != null ? cfg.optJSONObject("calculation").optString("methodId", "ifb") : "ifb");
            result.put("asrMethod", ctx.hanafiAsr ? "hanafi" : "standard");

            SimpleDateFormat timeFmt = new SimpleDateFormat("h:mm a", Locale.US);
            timeFmt.setTimeZone(ctx.timeZone);
            SimpleDateFormat dateTimeFmt = new SimpleDateFormat("MMM d, h:mm a", Locale.US);
            dateTimeFmt.setTimeZone(ctx.timeZone);

            boolean salahMaster = cfg.optBoolean("salahMasterEnabled", true);
            JSONObject prayersObj = cfg.optJSONObject("prayers");
            JSONArray slots = new JSONArray();

            Calendar todayCal = Calendar.getInstance(ctx.timeZone);
            todayCal.setTimeInMillis(nowMs);
            double offsetHours = ctx.timeZone.getOffset(nowMs) / 3600000.0;
            int[] todayTimes = NoorPrayerCalculator.calculatePrayerTimesMinutes(
                ctx.lat, ctx.lon, todayCal, offsetHours,
                ctx.fajrAngle, ctx.ishaAngle, ctx.ishaIntervalMinutes, ctx.hanafiAsr
            );

            for (int i = 0; i < NoorNotificationStore.SALAH_KEYS.length; i++) {
                String key = NoorNotificationStore.SALAH_KEYS[i];
                int timeIdx = PRAYER_TIME_INDICES[i];
                JSONObject pCfg = prayersObj != null ? prayersObj.optJSONObject(key) : null;
                boolean enabled = salahMaster && (pCfg == null || pCfg.optBoolean("enabled", true));
                int advMin = pCfg != null ? pCfg.optInt("advanceMinutes", 0) : 0;

                TriggerSlot nextExact = computeNextPrayerTrigger(appCtx, ctx, key, timeIdx, 0, nowMs);
                JSONObject item = new JSONObject();
                item.put("slotKey", key);
                item.put("category", "salah");
                item.put("enabled", enabled);
                item.put("todayTimeFormatted", NoorPrayerCalculator.formatMinutes12h(todayTimes[timeIdx]));
                item.put("nextTriggerMs", nextExact.triggerMs);
                item.put("nextTriggerFormatted", dateTimeFmt.format(new Date(nextExact.triggerMs)));
                item.put("soundMode", pCfg != null ? pCfg.optString("soundMode", "full_adhan") : "full_adhan");
                item.put("adhanTrack", pCfg != null ? pCfg.optString("adhanTrack", "adhan_makkah") : "adhan_makkah");
                item.put("advanceMinutes", advMin);
                if (advMin > 0) {
                    TriggerSlot advSlot = computeNextPrayerTrigger(appCtx, ctx, key + "_adv", timeIdx, advMin, nowMs);
                    item.put("nextAdvanceFormatted", dateTimeFmt.format(new Date(advSlot.triggerMs)));
                }
                slots.put(item);
            }

            // Morning Quran
            JSONObject qm = cfg.optJSONObject("quranMorning");
            boolean qmEnabled = qm == null || qm.optBoolean("enabled", true);
            int qmDelay = qm != null ? qm.optInt("delayMinutes", 15) : 15;
            TriggerSlot qmSlot = computeNextMorningQuranTrigger(appCtx, ctx, qmDelay, nowMs);
            JSONObject qmItem = new JSONObject();
            qmItem.put("slotKey", "quran_morning");
            qmItem.put("category", "quran");
            qmItem.put("enabled", qmEnabled);
            qmItem.put("todayTimeFormatted", NoorPrayerCalculator.formatMinutes12h(todayTimes[0] + qmDelay));
            qmItem.put("nextTriggerMs", qmSlot.triggerMs);
            qmItem.put("nextTriggerFormatted", dateTimeFmt.format(new Date(qmSlot.triggerMs)));
            qmItem.put("soundMode", qm != null ? qm.optString("soundMode", "chime") : "chime");
            qmItem.put("delayMinutes", qmDelay);
            slots.put(qmItem);

            // Night Quran
            JSONObject qn = cfg.optJSONObject("quranNight");
            boolean qnEnabled = qn == null || qn.optBoolean("enabled", true);
            int qnHour = qn != null ? qn.optInt("hour", 22) : 22;
            int qnMin = qn != null ? qn.optInt("minute", 0) : 0;
            TriggerSlot qnSlot = computeNextFixedTimeTrigger(appCtx, ctx.timeZone, "quran_night", qnHour, qnMin, nowMs);
            JSONObject qnItem = new JSONObject();
            qnItem.put("slotKey", "quran_night");
            qnItem.put("category", "quran");
            qnItem.put("enabled", qnEnabled);
            qnItem.put("todayTimeFormatted", NoorPrayerCalculator.formatMinutes12h(qnHour * 60 + qnMin));
            qnItem.put("nextTriggerMs", qnSlot.triggerMs);
            qnItem.put("nextTriggerFormatted", dateTimeFmt.format(new Date(qnSlot.triggerMs)));
            qnItem.put("soundMode", qn != null ? qn.optString("soundMode", "chime") : "chime");
            slots.put(qnItem);

            result.put("slots", slots);
        } catch (Exception ignored) {
        }
        return result;
    }

    private static void ensureMaintenanceJob(Context appCtx) {
        try {
            JobScheduler js = (JobScheduler) appCtx.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            ComponentName serviceName = new ComponentName(appCtx, NoorRescheduleJobService.class);
            JobInfo.Builder builder = new JobInfo.Builder(JOB_RESCHEDULE_ID, serviceName)
                .setPeriodic(6L * 60L * 60L * 1000L)
                .setPersisted(true);
            js.schedule(builder.build());
        } catch (Exception ignored) {
        }
    }

    private static Intent buildSalahIntent(
        Context appCtx,
        String key,
        boolean isAdvance,
        int advMin,
        String dayStamp,
        String prayerTimeFormatted
    ) {
        Intent intent = new Intent(appCtx, NoorNotificationReceiver.class);
        intent.setAction(ACTION_FIRE_SALAH);
        intent.putExtra(EXTRA_PRAYER_KEY, key);
        intent.putExtra(EXTRA_IS_ADVANCE, isAdvance);
        intent.putExtra(EXTRA_ADVANCE_MIN, advMin);
        intent.putExtra(EXTRA_DAY_STAMP, dayStamp);
        intent.putExtra(EXTRA_PRAYER_TIME_LABEL, prayerTimeFormatted);
        return intent;
    }

    private static void scheduleAlarmAt(Context appCtx, int requestCode, long triggerAtMs, Intent intent) {
        scheduleInexactOrExact(appCtx, requestCode, triggerAtMs, intent, true);
    }

    private static void scheduleInexactOrExact(
        Context appCtx,
        int requestCode,
        long triggerAtMs,
        Intent intent,
        boolean preferExact
    ) {
        try {
            AlarmManager am = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            PendingIntent pi = PendingIntent.getBroadcast(
                appCtx,
                requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            long safeTrigger = Math.max(System.currentTimeMillis() + 500L, triggerAtMs);
            if (preferExact && canScheduleExactAlarms(appCtx)) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, safeTrigger, pi);
            } else {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, safeTrigger, pi);
            }
        } catch (SecurityException se) {
            try {
                AlarmManager am = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
                if (am != null) {
                    PendingIntent pi = PendingIntent.getBroadcast(
                        appCtx,
                        requestCode,
                        intent,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
                    );
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, Math.max(System.currentTimeMillis() + 500L, triggerAtMs), pi);
                }
            } catch (Exception ignored) {
            }
        } catch (Exception ignored) {
        }
    }

    private static void cancelAlarm(
        Context appCtx,
        int requestCode,
        String action,
        String prayerKey,
        boolean isAdvance
    ) {
        try {
            AlarmManager am = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent intent = new Intent(appCtx, NoorNotificationReceiver.class);
            intent.setAction(action);
            if (prayerKey != null) {
                intent.putExtra(EXTRA_PRAYER_KEY, prayerKey);
                intent.putExtra(EXTRA_IS_ADVANCE, isAdvance);
            }
            PendingIntent pi = PendingIntent.getBroadcast(
                appCtx,
                requestCode,
                intent,
                PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
            );
            if (pi != null) {
                am.cancel(pi);
                pi.cancel();
            }
        } catch (Exception ignored) {
        }
    }

    private static final class ResolvedScheduleContext {
        final double lat;
        final double lon;
        final String cityName;
        final String countryName;
        final TimeZone timeZone;
        final double fajrAngle;
        final double ishaAngle;
        final int ishaIntervalMinutes;
        final boolean hanafiAsr;

        ResolvedScheduleContext(
            double lat,
            double lon,
            String cityName,
            String countryName,
            TimeZone timeZone,
            double fajrAngle,
            double ishaAngle,
            int ishaIntervalMinutes,
            boolean hanafiAsr
        ) {
            this.lat = lat;
            this.lon = lon;
            this.cityName = cityName;
            this.countryName = countryName;
            this.timeZone = timeZone;
            this.fajrAngle = fajrAngle;
            this.ishaAngle = ishaAngle;
            this.ishaIntervalMinutes = ishaIntervalMinutes;
            this.hanafiAsr = hanafiAsr;
        }
    }

    private static final class TriggerSlot {
        final long triggerMs;
        final String dayStamp;
        final String prayerTimeFormatted;

        TriggerSlot(long triggerMs, String dayStamp, String prayerTimeFormatted) {
            this.triggerMs = triggerMs;
            this.dayStamp = dayStamp;
            this.prayerTimeFormatted = prayerTimeFormatted;
        }
    }

    private static ResolvedScheduleContext resolveContext(JSONObject cfg, long nowMs) {
        JSONObject loc = cfg.optJSONObject("location");
        double lat = loc != null ? loc.optDouble("latitude", 22.8456) : 22.8456;
        double lon = loc != null ? loc.optDouble("longitude", 89.5403) : 89.5403;
        String city = loc != null ? loc.optString("cityName", "Khulna") : "Khulna";
        String country = loc != null ? loc.optString("countryName", "Bangladesh") : "Bangladesh";
        String ianaTz = (loc != null && loc.has("timezone")) ? loc.optString("timezone", "") : "";
        double customOffsetHours = (loc != null && loc.has("utcOffsetSeconds") && !loc.isNull("utcOffsetSeconds"))
            ? (loc.optDouble("utcOffsetSeconds", Double.NaN) / 3600.0)
            : Double.NaN;

        String tzId = NoorPrayerCalculator.resolveTargetTimeZoneId(lat, lon, ianaTz, customOffsetHours, nowMs);
        TimeZone tz = TimeZone.getTimeZone(tzId);

        JSONObject calc = cfg.optJSONObject("calculation");
        double fajrAngle = calc != null ? calc.optDouble("fajrAngle", 18.0) : 18.0;
        double ishaAngle = calc != null ? calc.optDouble("ishaAngle", 18.0) : 18.0;
        int ishaInterval = calc != null ? calc.optInt("ishaIntervalMinutes", 0) : 0;
        boolean hanafi = calc == null || !"standard".equalsIgnoreCase(calc.optString("asrMethod", "hanafi"));

        return new ResolvedScheduleContext(lat, lon, city, country, tz, fajrAngle, ishaAngle, ishaInterval, hanafi);
    }

    private static String dayStampForCalendar(Calendar cal) {
        return String.format(
            Locale.US,
            "%04d-%02d-%02d",
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH) + 1,
            cal.get(Calendar.DAY_OF_MONTH)
        );
    }

    private static TriggerSlot computeNextPrayerTrigger(
        Context appCtx,
        ResolvedScheduleContext ctx,
        String dedupKey,
        int timeIdx,
        int subtractMinutes,
        long nowMs
    ) {
        Calendar candidateDay = Calendar.getInstance(ctx.timeZone);
        candidateDay.setTimeInMillis(nowMs);

        for (int dayOffset = 0; dayOffset <= 2; dayOffset++) {
            Calendar dayCal = (Calendar) candidateDay.clone();
            dayCal.add(Calendar.DAY_OF_YEAR, dayOffset);
            double offsetHours = ctx.timeZone.getOffset(dayCal.getTimeInMillis()) / 3600000.0;
            int[] mins = NoorPrayerCalculator.calculatePrayerTimesMinutes(
                ctx.lat, ctx.lon, dayCal, offsetHours,
                ctx.fajrAngle, ctx.ishaAngle, ctx.ishaIntervalMinutes, ctx.hanafiAsr
            );
            int prayerMin = mins[timeIdx];
            String prayerFormatted = NoorPrayerCalculator.formatMinutes12h(prayerMin);

            Calendar trig = (Calendar) dayCal.clone();
            trig.set(Calendar.HOUR_OF_DAY, 0);
            trig.set(Calendar.MINUTE, 0);
            trig.set(Calendar.SECOND, 0);
            trig.set(Calendar.MILLISECOND, 0);
            trig.add(Calendar.MINUTE, prayerMin - subtractMinutes);

            String stamp = dayStampForCalendar(dayCal);
            boolean alreadyFired = NoorNotificationStore.wasFiredForStamp(appCtx, dedupKey, stamp);
            if (!alreadyFired && trig.getTimeInMillis() > nowMs + 1500L) {
                return new TriggerSlot(trig.getTimeInMillis(), stamp, prayerFormatted);
            }
        }

        // Safe fallback (tomorrow)
        Calendar fallback = (Calendar) candidateDay.clone();
        fallback.add(Calendar.DAY_OF_YEAR, 1);
        return new TriggerSlot(fallback.getTimeInMillis(), dayStampForCalendar(fallback), "");
    }

    private static TriggerSlot computeNextMorningQuranTrigger(
        Context appCtx,
        ResolvedScheduleContext ctx,
        int delayAfterFajrMinutes,
        long nowMs
    ) {
        Calendar candidateDay = Calendar.getInstance(ctx.timeZone);
        candidateDay.setTimeInMillis(nowMs);

        for (int dayOffset = 0; dayOffset <= 2; dayOffset++) {
            Calendar dayCal = (Calendar) candidateDay.clone();
            dayCal.add(Calendar.DAY_OF_YEAR, dayOffset);
            double offsetHours = ctx.timeZone.getOffset(dayCal.getTimeInMillis()) / 3600000.0;
            int[] mins = NoorPrayerCalculator.calculatePrayerTimesMinutes(
                ctx.lat, ctx.lon, dayCal, offsetHours,
                ctx.fajrAngle, ctx.ishaAngle, ctx.ishaIntervalMinutes, ctx.hanafiAsr
            );
            int fajrMin = mins[0];
            String fajrFormatted = NoorPrayerCalculator.formatMinutes12h(fajrMin);

            Calendar trig = (Calendar) dayCal.clone();
            trig.set(Calendar.HOUR_OF_DAY, 0);
            trig.set(Calendar.MINUTE, 0);
            trig.set(Calendar.SECOND, 0);
            trig.set(Calendar.MILLISECOND, 0);
            trig.add(Calendar.MINUTE, fajrMin + delayAfterFajrMinutes);

            String stamp = dayStampForCalendar(dayCal);
            boolean alreadyFired = NoorNotificationStore.wasFiredForStamp(appCtx, "quran_morning", stamp);
            if (!alreadyFired && trig.getTimeInMillis() > nowMs + 1500L) {
                return new TriggerSlot(trig.getTimeInMillis(), stamp, fajrFormatted);
            }
        }

        Calendar fallback = (Calendar) candidateDay.clone();
        fallback.add(Calendar.DAY_OF_YEAR, 1);
        return new TriggerSlot(fallback.getTimeInMillis(), dayStampForCalendar(fallback), "");
    }

    private static TriggerSlot computeNextFixedTimeTrigger(
        Context appCtx,
        TimeZone tz,
        String dedupKey,
        int hourOfDay,
        int minute,
        long nowMs
    ) {
        Calendar candidateDay = Calendar.getInstance(tz);
        candidateDay.setTimeInMillis(nowMs);

        for (int dayOffset = 0; dayOffset <= 2; dayOffset++) {
            Calendar trig = (Calendar) candidateDay.clone();
            trig.add(Calendar.DAY_OF_YEAR, dayOffset);
            trig.set(Calendar.HOUR_OF_DAY, hourOfDay);
            trig.set(Calendar.MINUTE, minute);
            trig.set(Calendar.SECOND, 0);
            trig.set(Calendar.MILLISECOND, 0);

            String stamp = dayStampForCalendar(trig);
            boolean alreadyFired = NoorNotificationStore.wasFiredForStamp(appCtx, dedupKey, stamp);
            if (!alreadyFired && trig.getTimeInMillis() > nowMs + 1500L) {
                return new TriggerSlot(trig.getTimeInMillis(), stamp, NoorPrayerCalculator.formatMinutes12h(hourOfDay * 60 + minute));
            }
        }

        Calendar fallback = (Calendar) candidateDay.clone();
        fallback.add(Calendar.DAY_OF_YEAR, 1);
        return new TriggerSlot(fallback.getTimeInMillis(), dayStampForCalendar(fallback), NoorPrayerCalculator.formatMinutes12h(hourOfDay * 60 + minute));
    }
}
