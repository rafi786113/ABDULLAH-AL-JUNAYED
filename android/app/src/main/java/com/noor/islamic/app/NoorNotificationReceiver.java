package com.noor.islamic.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;

import org.json.JSONObject;

import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class NoorNotificationReceiver extends BroadcastReceiver {

    public static final String ACTION_STOP_ADHAN = "com.noor.islamic.app.ACTION_STOP_ADHAN";

    private static final int NOTIF_ID_SALAH_BASE = 5100;
    private static final int NOTIF_ID_ADVANCE_BASE = 5200;
    private static final int NOTIF_ID_QURAN_MORNING = 5301;
    private static final int NOTIF_ID_QURAN_NIGHT = 5302;
    private static final int NOTIF_ID_TEST = 5401;

    private static final ExecutorService RECEIVER_EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        final String action = intent.getAction();
        if (action == null) return;

        if (ACTION_STOP_ADHAN.equals(action)) {
            try {
                Intent stopSvc = new Intent(context, NoorAdhanService.class);
                stopSvc.setAction(NoorAdhanService.ACTION_STOP_ADHAN);
                context.startService(stopSvc);
            } catch (Exception ignored) {
            }
            return;
        }

        final Context appCtx = context.getApplicationContext();
        final PendingResult pendingResult = goAsync();
        final Intent intentCopy = new Intent(intent);

        RECEIVER_EXECUTOR.execute(() -> {
            PowerManager.WakeLock wl = null;
            try {
                PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Noor:NotifReceiver");
                    wl.setReferenceCounted(false);
                    wl.acquire(10_000L);
                }

                NoorNotificationChannels.ensureChannels(appCtx);

                if (NoorNotificationScheduler.ACTION_FIRE_SALAH.equals(action)) {
                    handleSalahAlarm(appCtx, intentCopy);
                    NoorNotificationScheduler.scheduleAll(appCtx);
                } else if (NoorNotificationScheduler.ACTION_FIRE_QURAN_MORNING.equals(action)) {
                    handleQuranMorningAlarm(appCtx, intentCopy);
                    NoorNotificationScheduler.scheduleAll(appCtx);
                } else if (NoorNotificationScheduler.ACTION_FIRE_QURAN_NIGHT.equals(action)) {
                    handleQuranNightAlarm(appCtx, intentCopy);
                    NoorNotificationScheduler.scheduleAll(appCtx);
                } else if (NoorNotificationScheduler.ACTION_FIRE_TEST.equals(action)) {
                    String slot = intentCopy.getStringExtra(NoorNotificationScheduler.EXTRA_TEST_SLOT);
                    dispatchTestImmediate(appCtx, slot);
                } else if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                    || Intent.ACTION_LOCKED_BOOT_COMPLETED.equals(action)
                    || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                    || Intent.ACTION_TIME_CHANGED.equals(action)
                    || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                    || Intent.ACTION_DATE_CHANGED.equals(action)
                    || "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED".equals(action)
                    || NoorNotificationScheduler.ACTION_DAILY_RESCHEDULE.equals(action)) {
                    NoorNotificationScheduler.scheduleAll(appCtx);
                    NoorWidgetProvider.updateAllWidgets(appCtx);
                }
            } catch (Exception ignored) {
            } finally {
                if (wl != null && wl.isHeld()) {
                    try {
                        wl.release();
                    } catch (Exception ignored) {
                    }
                }
                pendingResult.finish();
            }
        });
    }

    private static void handleSalahAlarm(Context appCtx, Intent intent) {
        String prayerKey = intent.getStringExtra(NoorNotificationScheduler.EXTRA_PRAYER_KEY);
        if (prayerKey == null || prayerKey.trim().isEmpty()) prayerKey = "fajr";
        prayerKey = prayerKey.toLowerCase(Locale.ENGLISH);

        boolean isAdvance = intent.getBooleanExtra(NoorNotificationScheduler.EXTRA_IS_ADVANCE, false);
        int advMin = intent.getIntExtra(NoorNotificationScheduler.EXTRA_ADVANCE_MIN, 0);
        String dayStamp = intent.getStringExtra(NoorNotificationScheduler.EXTRA_DAY_STAMP);
        String prayerTimeLabel = intent.getStringExtra(NoorNotificationScheduler.EXTRA_PRAYER_TIME_LABEL);

        String dedupKey = isAdvance ? (prayerKey + "_adv") : prayerKey;
        if (dayStamp != null && NoorNotificationStore.wasFiredForStamp(appCtx, dedupKey, dayStamp)) {
            return;
        }

        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        if (!cfg.optBoolean("salahMasterEnabled", true)) return;
        JSONObject prayers = cfg.optJSONObject("prayers");
        JSONObject pCfg = prayers != null ? prayers.optJSONObject(prayerKey) : null;
        if (pCfg != null && !pCfg.optBoolean("enabled", true)) return;

        if (dayStamp != null) {
            NoorNotificationStore.markFiredForStamp(appCtx, dedupKey, dayStamp);
        }

        String lang = cfg.optString("language", "en");
        String city = cfg.optJSONObject("location") != null
            ? cfg.optJSONObject("location").optString("cityName", "Your Location")
            : "Your Location";
        String prayerName = NoorNotificationStore.prayerDisplayName(prayerKey, lang);
        boolean vibrate = pCfg == null || pCfg.optBoolean("vibrate", true);
        int prayerSlotOffset = prayerOffsetIndex(prayerKey);

        if (isAdvance) {
            String title;
            String body;
            if ("bn".equals(lang)) {
                title = prayerName + " সালাতের " + advMin + " মিনিট বাকি";
                body = city + " • আসন্ন ওয়াক্ত (" + (prayerTimeLabel == null ? "" : prayerTimeLabel) + ")। অযু ও প্রস্তুতি নিন।";
            } else if ("ar".equals(lang)) {
                title = "اقترب وقت صلاة " + prayerName + " (" + advMin + " د)";
                body = city + " • موعد الصلاة " + (prayerTimeLabel == null ? "" : prayerTimeLabel) + " — استعد للصلاة.";
            } else {
                title = prayerName + " in " + advMin + " minutes";
                body = city + (prayerTimeLabel != null && !prayerTimeLabel.isEmpty() ? " • Begins at " + prayerTimeLabel : "") + ". Prepare for prayer.";
            }
            postAdvanceNotification(appCtx, NOTIF_ID_ADVANCE_BASE + prayerSlotOffset, title, body, vibrate);
            return;
        }

        String soundMode = pCfg != null ? pCfg.optString("soundMode", "full_adhan") : "full_adhan";
        String track = pCfg != null ? pCfg.optString("adhanTrack", "adhan_makkah") : "adhan_makkah";

        String title;
        String body;
        if ("bn".equals(lang)) {
            title = "হাইয়া আলাস সালাহ • " + prayerName + " ওয়াক্ত শুরু";
            body = city + (prayerTimeLabel != null && !prayerTimeLabel.isEmpty() ? " (" + prayerTimeLabel + ")" : "") + " — এখন নামাযের সময় হয়েছে।";
        } else if ("ar".equals(lang)) {
            title = "حيّ على الصلاة • حان وقت " + prayerName;
            body = city + (prayerTimeLabel != null && !prayerTimeLabel.isEmpty() ? " (" + prayerTimeLabel + ")" : "") + " — قد حان وقت الصلاة الآن.";
        } else {
            title = prayerName + " Prayer Time";
            body = city + (prayerTimeLabel != null && !prayerTimeLabel.isEmpty() ? " (" + prayerTimeLabel + ")" : "") + " — It is time for " + prayerName + " Salah.";
        }

        deliverSalahWithAudioMode(appCtx, NOTIF_ID_SALAH_BASE + prayerSlotOffset, title, body, soundMode, track, vibrate, false);
    }

    private static void deliverSalahWithAudioMode(
        Context appCtx,
        int notifId,
        String title,
        String body,
        String soundMode,
        String track,
        boolean vibrate,
        boolean isPreview
    ) {
        if ("full_adhan".equals(soundMode)) {
            boolean fgsStarted = false;
            try {
                Intent svcIntent = new Intent(appCtx, NoorAdhanService.class);
                svcIntent.setAction(NoorAdhanService.ACTION_PLAY_ADHAN);
                svcIntent.putExtra(NoorAdhanService.EXTRA_TRACK_ID, track);
                svcIntent.putExtra(NoorAdhanService.EXTRA_TITLE, title);
                svcIntent.putExtra(NoorAdhanService.EXTRA_BODY, body);
                svcIntent.putExtra(NoorAdhanService.EXTRA_VIBRATE, vibrate);
                svcIntent.putExtra(NoorAdhanService.EXTRA_IS_PREVIEW, isPreview);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    appCtx.startForegroundService(svcIntent);
                } else {
                    appCtx.startService(svcIntent);
                }
                fgsStarted = true;
            } catch (Exception ignored) {
                fgsStarted = false;
            }

            if (!fgsStarted) {
                // Fallback gracefully on Android 12+ if background FGS restriction prevented starting MediaPlayback service
                postStandardSalahNotification(appCtx, notifId, title, body, "short_adhan", vibrate, 0);
            }
        } else {
            postStandardSalahNotification(appCtx, notifId, title, body, soundMode, vibrate, 0);
        }
    }

    public static void postStandardSalahNotification(
        Context appCtx,
        int notifId,
        String title,
        String body,
        String soundMode,
        boolean vibrate,
        int overridePriority
    ) {
        NoorNotificationChannels.ensureChannels(appCtx);
        String channelId = NoorNotificationChannels.pickSalahChannel(soundMode, vibrate);
        Intent tapIntent = new Intent(appCtx, MainActivity.class);
        tapIntent.putExtra("noor_target_mode", "salat");
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tapPi = PendingIntent.getActivity(
            appCtx,
            notifId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
            ? new Notification.Builder(appCtx, channelId)
            : new Notification.Builder(appCtx);

        b.setSmallIcon(R.drawable.ic_stat_noor_salah)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setContentIntent(tapPi)
            .setAutoCancel(true)
            .setColor(Color.parseColor("#0F3D34"))
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            if ("short_adhan".equals(soundMode)) {
                Uri uri = NoorNotificationChannels.rawAudioUri(appCtx, R.raw.adhan_short);
                b.setSound(uri, new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
            }
            if (vibrate) {
                b.setVibrate(new long[]{0L, 300L, 180L, 380L});
            }
            b.setPriority("silent".equals(soundMode) ? Notification.PRIORITY_DEFAULT : Notification.PRIORITY_HIGH);
        }

        try {
            Bitmap logo = BitmapFactory.decodeResource(appCtx.getResources(), R.drawable.noor_widget_logo);
            if (logo != null) b.setLargeIcon(logo);
        } catch (Exception ignored) {
        }

        NotificationManager nm = (NotificationManager) appCtx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(notifId, b.build());
        }
    }

    private static void postAdvanceNotification(
        Context appCtx,
        int notifId,
        String title,
        String body,
        boolean vibrate
    ) {
        NoorNotificationChannels.ensureChannels(appCtx);
        String channelId = NoorNotificationChannels.pickAdvanceChannel(vibrate);

        Intent tapIntent = new Intent(appCtx, MainActivity.class);
        tapIntent.putExtra("noor_target_mode", "salat");
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tapPi = PendingIntent.getActivity(
            appCtx,
            notifId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
            ? new Notification.Builder(appCtx, channelId)
            : new Notification.Builder(appCtx);

        b.setSmallIcon(R.drawable.ic_stat_noor_salah)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setContentIntent(tapPi)
            .setAutoCancel(true)
            .setColor(Color.parseColor("#B47D1E"))
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            b.setSound(NoorNotificationChannels.rawAudioUri(appCtx, R.raw.quran_reminder_chime));
            if (vibrate) b.setVibrate(new long[]{0L, 220L, 140L, 220L});
            b.setPriority(Notification.PRIORITY_HIGH);
        }

        NotificationManager nm = (NotificationManager) appCtx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(notifId, b.build());
        }
    }

    private static void handleQuranMorningAlarm(Context appCtx, Intent intent) {
        String dayStamp = intent.getStringExtra(NoorNotificationScheduler.EXTRA_DAY_STAMP);
        if (dayStamp != null && NoorNotificationStore.wasFiredForStamp(appCtx, "quran_morning", dayStamp)) {
            return;
        }
        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        JSONObject qm = cfg.optJSONObject("quranMorning");
        if (qm != null && !qm.optBoolean("enabled", true)) return;

        if (dayStamp != null) {
            NoorNotificationStore.markFiredForStamp(appCtx, "quran_morning", dayStamp);
        }

        String title = (qm != null && !qm.optString("customTitle", "").trim().isEmpty())
            ? qm.optString("customTitle").trim()
            : NoorNotificationStore.DEFAULT_MORNING_TITLE;
        String body = (qm != null && !qm.optString("customBody", "").trim().isEmpty())
            ? qm.optString("customBody").trim()
            : NoorNotificationStore.DEFAULT_MORNING_BODY;
        String soundMode = qm != null ? qm.optString("soundMode", "chime") : "chime";
        boolean vibrate = qm == null || qm.optBoolean("vibrate", true);

        postQuranNotification(appCtx, NOTIF_ID_QURAN_MORNING, title, body, soundMode, vibrate);
    }

    private static void handleQuranNightAlarm(Context appCtx, Intent intent) {
        String dayStamp = intent.getStringExtra(NoorNotificationScheduler.EXTRA_DAY_STAMP);
        if (dayStamp != null && NoorNotificationStore.wasFiredForStamp(appCtx, "quran_night", dayStamp)) {
            return;
        }
        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        JSONObject qn = cfg.optJSONObject("quranNight");
        if (qn != null && !qn.optBoolean("enabled", true)) return;

        if (dayStamp != null) {
            NoorNotificationStore.markFiredForStamp(appCtx, "quran_night", dayStamp);
        }

        String title = (qn != null && !qn.optString("customTitle", "").trim().isEmpty())
            ? qn.optString("customTitle").trim()
            : NoorNotificationStore.DEFAULT_NIGHT_TITLE;
        String body = (qn != null && !qn.optString("customBody", "").trim().isEmpty())
            ? qn.optString("customBody").trim()
            : NoorNotificationStore.DEFAULT_NIGHT_BODY;
        String soundMode = qn != null ? qn.optString("soundMode", "chime") : "chime";
        boolean vibrate = qn == null || qn.optBoolean("vibrate", true);

        postQuranNotification(appCtx, NOTIF_ID_QURAN_NIGHT, title, body, soundMode, vibrate);
    }

    private static void postQuranNotification(
        Context appCtx,
        int notifId,
        String title,
        String body,
        String soundMode,
        boolean vibrate
    ) {
        NoorNotificationChannels.ensureChannels(appCtx);
        String channelId = NoorNotificationChannels.pickQuranChannel(soundMode, vibrate);

        Intent tapIntent = new Intent(appCtx, MainActivity.class);
        tapIntent.putExtra("noor_target_mode", "quran");
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tapPi = PendingIntent.getActivity(
            appCtx,
            notifId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder b = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
            ? new Notification.Builder(appCtx, channelId)
            : new Notification.Builder(appCtx);

        b.setSmallIcon(R.drawable.ic_stat_noor_quran)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body))
            .setContentIntent(tapPi)
            .setAutoCancel(true)
            .setColor(Color.parseColor("#0F3D34"))
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            if (!"silent".equals(soundMode)) {
                b.setSound(NoorNotificationChannels.rawAudioUri(appCtx, R.raw.quran_reminder_chime));
            }
            if (vibrate) b.setVibrate(new long[]{0L, 220L, 140L, 220L});
            b.setPriority("silent".equals(soundMode) ? Notification.PRIORITY_DEFAULT : Notification.PRIORITY_HIGH);
        }

        try {
            Bitmap logo = BitmapFactory.decodeResource(appCtx.getResources(), R.drawable.noor_widget_logo);
            if (logo != null) b.setLargeIcon(logo);
        } catch (Exception ignored) {
        }

        NotificationManager nm = (NotificationManager) appCtx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.notify(notifId, b.build());
        }
    }

    public static void dispatchTestImmediate(Context appCtx, String slotType) {
        String safeSlot = (slotType == null || slotType.trim().isEmpty()) ? "fajr" : slotType.trim().toLowerCase(Locale.ENGLISH);
        JSONObject cfg = NoorNotificationStore.loadSettings(appCtx);
        String lang = cfg.optString("language", "en");

        if ("quran_morning".equals(safeSlot)) {
            JSONObject qm = cfg.optJSONObject("quranMorning");
            String title = (qm != null && !qm.optString("customTitle", "").trim().isEmpty())
                ? qm.optString("customTitle").trim()
                : NoorNotificationStore.DEFAULT_MORNING_TITLE;
            String body = (qm != null && !qm.optString("customBody", "").trim().isEmpty())
                ? qm.optString("customBody").trim()
                : NoorNotificationStore.DEFAULT_MORNING_BODY;
            String soundMode = qm != null ? qm.optString("soundMode", "chime") : "chime";
            boolean vibrate = qm == null || qm.optBoolean("vibrate", true);
            postQuranNotification(appCtx, NOTIF_ID_TEST, "[Test] " + title, body, soundMode, vibrate);
            return;
        }

        if ("quran_night".equals(safeSlot)) {
            JSONObject qn = cfg.optJSONObject("quranNight");
            String title = (qn != null && !qn.optString("customTitle", "").trim().isEmpty())
                ? qn.optString("customTitle").trim()
                : NoorNotificationStore.DEFAULT_NIGHT_TITLE;
            String body = (qn != null && !qn.optString("customBody", "").trim().isEmpty())
                ? qn.optString("customBody").trim()
                : NoorNotificationStore.DEFAULT_NIGHT_BODY;
            String soundMode = qn != null ? qn.optString("soundMode", "chime") : "chime";
            boolean vibrate = qn == null || qn.optBoolean("vibrate", true);
            postQuranNotification(appCtx, NOTIF_ID_TEST + 1, "[Test] " + title, body, soundMode, vibrate);
            return;
        }

        String prayerKey = safeSlot;
        JSONObject prayers = cfg.optJSONObject("prayers");
        JSONObject pCfg = prayers != null ? prayers.optJSONObject(prayerKey) : null;
        String soundMode = pCfg != null ? pCfg.optString("soundMode", "short_adhan") : "short_adhan";
        String track = pCfg != null ? pCfg.optString("adhanTrack", "adhan_makkah") : "adhan_makkah";
        boolean vibrate = pCfg == null || pCfg.optBoolean("vibrate", true);
        String prayerName = NoorNotificationStore.prayerDisplayName(prayerKey, lang);
        String city = cfg.optJSONObject("location") != null
            ? cfg.optJSONObject("location").optString("cityName", "Your Location")
            : "Your Location";

        String title = "[Test] " + prayerName + " Prayer Time";
        String body = city + " — Sample Salah notification (" + soundMode.replace('_', ' ') + "). Tap to open Salat Times.";
        deliverSalahWithAudioMode(appCtx, NOTIF_ID_TEST + 2, title, body, soundMode, track, vibrate, true);
    }

    private static int prayerOffsetIndex(String key) {
        for (int i = 0; i < NoorNotificationStore.SALAH_KEYS.length; i++) {
            if (NoorNotificationStore.SALAH_KEYS[i].equals(key)) return i;
        }
        return 0;
    }
}
