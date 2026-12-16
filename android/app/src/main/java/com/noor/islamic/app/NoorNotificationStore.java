package com.noor.islamic.app;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Locale;

public final class NoorNotificationStore {

    public static final String PREFS_NAME = "noor_notification_prefs";
    private static final String KEY_SETTINGS_JSON = "settings_json";
    private static final String KEY_FIRED_PREFIX = "fired_day_";

    public static final String[] SALAH_KEYS = {"fajr", "dhuhr", "asr", "maghrib", "isha"};

    public static final String DEFAULT_MORNING_TITLE = "Time for Quran \uD83D\uDCD6";
    public static final String DEFAULT_MORNING_BODY =
        "Begin your day with the beautiful words of Allah. Take a moment to read the Holy Quran.";

    public static final String DEFAULT_NIGHT_TITLE = "Your Nightly Quran Reminder \uD83C\uDF19";
    public static final String DEFAULT_NIGHT_BODY =
        "Before ending your day, spend some peaceful moments with the Holy Quran.";

    private NoorNotificationStore() {}

    public static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static JSONObject createDefaultSettings() {
        JSONObject root = new JSONObject();
        try {
            root.put("salahMasterEnabled", true);
            root.put("language", "en");

            // Location & calculation settings (synced from app/widget)
            JSONObject loc = new JSONObject();
            loc.put("latitude", 22.8456);
            loc.put("longitude", 89.5403);
            loc.put("cityName", "Khulna");
            loc.put("countryName", "Bangladesh");
            loc.put("timezone", "Asia/Dhaka");
            loc.put("utcOffsetSeconds", 21600);
            loc.put("source", "default");
            root.put("location", loc);

            JSONObject calc = new JSONObject();
            calc.put("methodId", "ifb");
            calc.put("asrMethod", "hanafi");
            calc.put("fajrAngle", 18.0);
            calc.put("ishaAngle", 18.0);
            calc.put("ishaIntervalMinutes", 0);
            root.put("calculation", calc);

            JSONObject prayers = new JSONObject();
            for (String key : SALAH_KEYS) {
                JSONObject p = new JSONObject();
                p.put("enabled", true);
                p.put("soundMode", "full_adhan"); // full_adhan | short_adhan | silent
                p.put("adhanTrack", "adhan_makkah"); // adhan_makkah | adhan_madinah | adhan_classic
                p.put("advanceMinutes", 0); // 0 | 5 | 10 | 15
                p.put("vibrate", true);
                prayers.put(key, p);
            }
            root.put("prayers", prayers);

            JSONObject quranMorning = new JSONObject();
            quranMorning.put("enabled", true);
            quranMorning.put("delayMinutes", 15);
            quranMorning.put("soundMode", "chime"); // chime | silent
            quranMorning.put("vibrate", true);
            quranMorning.put("customTitle", "");
            quranMorning.put("customBody", "");
            root.put("quranMorning", quranMorning);

            JSONObject quranNight = new JSONObject();
            quranNight.put("enabled", true);
            quranNight.put("hour", 22); // 10:00 PM
            quranNight.put("minute", 0);
            quranNight.put("soundMode", "chime"); // chime | silent
            quranNight.put("vibrate", true);
            quranNight.put("customTitle", "");
            quranNight.put("customBody", "");
            root.put("quranNight", quranNight);
        } catch (Exception ignored) {
        }
        return root;
    }

    public static synchronized JSONObject loadSettings(Context context) {
        JSONObject defaults = createDefaultSettings();
        try {
            SharedPreferences sp = prefs(context);
            String raw = sp.getString(KEY_SETTINGS_JSON, "");
            JSONObject stored = (raw != null && !raw.trim().isEmpty()) ? new JSONObject(raw) : null;
            if (stored == null) {
                pullWidgetLocationIntoSettings(context, defaults);
                return defaults;
            }
            return mergeWithDefaults(defaults, stored);
        } catch (Exception ignored) {
            return defaults;
        }
    }

    public static synchronized JSONObject saveSettingsJson(Context context, String rawJson) {
        JSONObject defaults = createDefaultSettings();
        try {
            if (rawJson != null && !rawJson.trim().isEmpty()) {
                JSONObject incoming = new JSONObject(rawJson);
                JSONObject merged = mergeWithDefaults(defaults, incoming);
                prefs(context).edit().putString(KEY_SETTINGS_JSON, merged.toString()).apply();
                return merged;
            }
        } catch (Exception ignored) {
        }
        return loadSettings(context);
    }

    public static synchronized void updateLocation(
        Context context,
        double lat,
        double lon,
        String city,
        String country,
        String timezone,
        double utcOffsetHours,
        String source
    ) {
        if (Double.isNaN(lat) || Double.isNaN(lon)) return;
        try {
            JSONObject cfg = loadSettings(context);
            JSONObject loc = cfg.optJSONObject("location");
            if (loc == null) loc = new JSONObject();
            loc.put("latitude", lat);
            loc.put("longitude", lon);
            if (city != null && !city.trim().isEmpty()) {
                loc.put("cityName", city.trim());
            }
            if (country != null && !country.trim().isEmpty()) {
                loc.put("countryName", country.trim());
            }
            if (timezone != null && !timezone.trim().isEmpty()) {
                loc.put("timezone", timezone.trim());
            }
            if (!Double.isNaN(utcOffsetHours) && !Double.isInfinite(utcOffsetHours)) {
                loc.put("utcOffsetSeconds", (int) Math.round(utcOffsetHours * 3600.0));
            } else {
                loc.remove("utcOffsetSeconds");
            }
            if (source != null && !source.trim().isEmpty()) {
                loc.put("source", source.trim());
            }
            cfg.put("location", loc);
            prefs(context).edit().putString(KEY_SETTINGS_JSON, cfg.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    private static void pullWidgetLocationIntoSettings(Context context, JSONObject target) {
        try {
            SharedPreferences wp = context.getApplicationContext().getSharedPreferences(
                NoorWidgetProvider.WIDGET_PREFS,
                Context.MODE_PRIVATE
            );
            String latStr = wp.getString(NoorWidgetProvider.KEY_LAT, null);
            String lonStr = wp.getString(NoorWidgetProvider.KEY_LON, null);
            if (latStr != null && lonStr != null) {
                double lat = Double.parseDouble(latStr);
                double lon = Double.parseDouble(lonStr);
                JSONObject loc = target.optJSONObject("location");
                if (loc != null && !Double.isNaN(lat) && !Double.isNaN(lon)) {
                    loc.put("latitude", lat);
                    loc.put("longitude", lon);
                    String city = wp.getString(NoorWidgetProvider.KEY_CITY, "");
                    if (city != null && !city.isEmpty()) loc.put("cityName", city);
                    String src = wp.getString(NoorWidgetProvider.KEY_SOURCE, "");
                    if (src != null && !src.isEmpty()) loc.put("source", src);
                    String country = wp.getString("country", "");
                    if (country != null && !country.isEmpty()) loc.put("countryName", country);
                    loc.remove("timezone");
                    loc.remove("utcOffsetSeconds");
                }
            }
        } catch (Exception ignored) {
        }
    }

    private static JSONObject mergeWithDefaults(JSONObject defaults, JSONObject incoming) {
        JSONObject out = new JSONObject();
        try {
            out.put("salahMasterEnabled", incoming.optBoolean("salahMasterEnabled", defaults.optBoolean("salahMasterEnabled", true)));
            String lang = incoming.optString("language", "en");
            if (!"en".equals(lang) && !"bn".equals(lang) && !"ar".equals(lang)) lang = "en";
            out.put("language", lang);

            JSONObject defLoc = defaults.getJSONObject("location");
            JSONObject inLoc = incoming.optJSONObject("location");
            JSONObject outLoc = new JSONObject();
            outLoc.put("latitude", inLoc != null ? inLoc.optDouble("latitude", defLoc.getDouble("latitude")) : defLoc.getDouble("latitude"));
            outLoc.put("longitude", inLoc != null ? inLoc.optDouble("longitude", defLoc.getDouble("longitude")) : defLoc.getDouble("longitude"));
            outLoc.put("cityName", inLoc != null ? inLoc.optString("cityName", defLoc.getString("cityName")) : defLoc.getString("cityName"));
            outLoc.put("countryName", inLoc != null ? inLoc.optString("countryName", defLoc.getString("countryName")) : defLoc.getString("countryName"));
            if (inLoc != null && inLoc.has("timezone") && !inLoc.isNull("timezone") && !inLoc.optString("timezone", "").isEmpty()) {
                outLoc.put("timezone", inLoc.optString("timezone"));
            }
            if (inLoc != null && inLoc.has("utcOffsetSeconds") && !inLoc.isNull("utcOffsetSeconds")) {
                outLoc.put("utcOffsetSeconds", inLoc.optInt("utcOffsetSeconds"));
            }
            outLoc.put("source", inLoc != null ? inLoc.optString("source", defLoc.getString("source")) : defLoc.getString("source"));
            out.put("location", outLoc);

            JSONObject defCalc = defaults.getJSONObject("calculation");
            JSONObject inCalc = incoming.optJSONObject("calculation");
            JSONObject outCalc = new JSONObject();
            outCalc.put("methodId", inCalc != null ? inCalc.optString("methodId", "ifb") : "ifb");
            String asr = inCalc != null ? inCalc.optString("asrMethod", "hanafi") : "hanafi";
            outCalc.put("asrMethod", "standard".equalsIgnoreCase(asr) ? "standard" : "hanafi");
            double fajrAng = inCalc != null ? inCalc.optDouble("fajrAngle", defCalc.getDouble("fajrAngle")) : 18.0;
            double ishaAng = inCalc != null ? inCalc.optDouble("ishaAngle", defCalc.getDouble("ishaAngle")) : 18.0;
            outCalc.put("fajrAngle", Math.max(10.0, Math.min(24.0, fajrAng)));
            outCalc.put("ishaAngle", Math.max(10.0, Math.min(24.0, ishaAng)));
            int interval = inCalc != null ? Math.max(0, Math.min(180, inCalc.optInt("ishaIntervalMinutes", 0))) : 0;
            outCalc.put("ishaIntervalMinutes", interval);
            out.put("calculation", outCalc);

            JSONObject defPrayers = defaults.getJSONObject("prayers");
            JSONObject inPrayers = incoming.optJSONObject("prayers");
            JSONObject outPrayers = new JSONObject();
            for (String key : SALAH_KEYS) {
                JSONObject dp = defPrayers.getJSONObject(key);
                JSONObject ip = inPrayers != null ? inPrayers.optJSONObject(key) : null;
                JSONObject op = new JSONObject();
                op.put("enabled", ip != null ? ip.optBoolean("enabled", dp.getBoolean("enabled")) : dp.getBoolean("enabled"));

                String soundMode = ip != null ? ip.optString("soundMode", "full_adhan") : "full_adhan";
                if (!"full_adhan".equals(soundMode) && !"short_adhan".equals(soundMode) && !"silent".equals(soundMode)) {
                    soundMode = "full_adhan";
                }
                op.put("soundMode", soundMode);

                String track = ip != null ? ip.optString("adhanTrack", "adhan_makkah") : "adhan_makkah";
                if (!"adhan_makkah".equals(track) && !"adhan_madinah".equals(track) && !"adhan_classic".equals(track)) {
                    track = "adhan_makkah";
                }
                op.put("adhanTrack", track);

                int adv = ip != null ? ip.optInt("advanceMinutes", 0) : 0;
                if (adv < 0) adv = 0;
                if (adv > 60) adv = 60;
                op.put("advanceMinutes", adv);

                op.put("vibrate", ip != null ? ip.optBoolean("vibrate", true) : true);
                outPrayers.put(key, op);
            }
            out.put("prayers", outPrayers);

            JSONObject defQm = defaults.getJSONObject("quranMorning");
            JSONObject inQm = incoming.optJSONObject("quranMorning");
            JSONObject outQm = new JSONObject();
            outQm.put("enabled", inQm != null ? inQm.optBoolean("enabled", defQm.getBoolean("enabled")) : true);
            int qmDelay = inQm != null ? inQm.optInt("delayMinutes", 15) : 15;
            outQm.put("delayMinutes", Math.max(1, Math.min(180, qmDelay)));
            String qmSound = inQm != null ? inQm.optString("soundMode", "chime") : "chime";
            outQm.put("soundMode", "silent".equals(qmSound) ? "silent" : "chime");
            outQm.put("vibrate", inQm != null ? inQm.optBoolean("vibrate", true) : true);
            outQm.put("customTitle", inQm != null ? inQm.optString("customTitle", "").trim() : "");
            outQm.put("customBody", inQm != null ? inQm.optString("customBody", "").trim() : "");
            out.put("quranMorning", outQm);

            JSONObject defQn = defaults.getJSONObject("quranNight");
            JSONObject inQn = incoming.optJSONObject("quranNight");
            JSONObject outQn = new JSONObject();
            outQn.put("enabled", inQn != null ? inQn.optBoolean("enabled", defQn.getBoolean("enabled")) : true);
            int qnHour = inQn != null ? inQn.optInt("hour", 22) : 22;
            int qnMin = inQn != null ? inQn.optInt("minute", 0) : 0;
            outQn.put("hour", Math.max(0, Math.min(23, qnHour)));
            outQn.put("minute", Math.max(0, Math.min(59, qnMin)));
            String qnSound = inQn != null ? inQn.optString("soundMode", "chime") : "chime";
            outQn.put("soundMode", "silent".equals(qnSound) ? "silent" : "chime");
            outQn.put("vibrate", inQn != null ? inQn.optBoolean("vibrate", true) : true);
            outQn.put("customTitle", inQn != null ? inQn.optString("customTitle", "").trim() : "");
            outQn.put("customBody", inQn != null ? inQn.optString("customBody", "").trim() : "");
            out.put("quranNight", outQn);
        } catch (Exception ignored) {
        }
        return out;
    }

    public static synchronized boolean wasFiredForStamp(Context context, String slotKey, String dayStamp) {
        if (slotKey == null || dayStamp == null) return false;
        String stored = prefs(context).getString(KEY_FIRED_PREFIX + slotKey, "");
        return dayStamp.equals(stored);
    }

    public static synchronized void markFiredForStamp(Context context, String slotKey, String dayStamp) {
        if (slotKey == null || dayStamp == null) return;
        prefs(context).edit().putString(KEY_FIRED_PREFIX + slotKey, dayStamp).apply();
    }

    public static String prayerDisplayName(String prayerKey, String lang) {
        String safe = prayerKey == null ? "fajr" : prayerKey.toLowerCase(Locale.ENGLISH);
        if ("bn".equals(lang)) {
            switch (safe) {
                case "fajr": return "ফজর (Fajr)";
                case "dhuhr": return "যোহর (Dhuhr)";
                case "asr": return "আসর (Asr)";
                case "maghrib": return "মাগরিব (Maghrib)";
                case "isha": return "ইশা (Isha)";
                default: return "সালাত";
            }
        }
        if ("ar".equals(lang)) {
            switch (safe) {
                case "fajr": return "الفجر (Fajr)";
                case "dhuhr": return "الظهر (Dhuhr)";
                case "asr": return "العصر (Asr)";
                case "maghrib": return "المغرب (Maghrib)";
                case "isha": return "العشاء (Isha)";
                default: return "الصلاة";
            }
        }
        switch (safe) {
            case "fajr": return "Fajr";
            case "dhuhr": return "Dhuhr";
            case "asr": return "Asr";
            case "maghrib": return "Maghrib";
            case "isha": return "Isha";
            default: return "Salah";
        }
    }
}
