package com.noor.islamic.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

public final class NoorNotificationChannels {

    public static final String CH_SALAH_SHORT_VIB = "noor_salah_short_vib_v1";
    public static final String CH_SALAH_SHORT_NOVIB = "noor_salah_short_novib_v1";
    public static final String CH_SALAH_FULL_VIB = "noor_salah_full_vib_v1";
    public static final String CH_SALAH_FULL_NOVIB = "noor_salah_full_novib_v1";
    public static final String CH_SALAH_SILENT_VIB = "noor_salah_silent_vib_v1";
    public static final String CH_SALAH_SILENT_NOVIB = "noor_salah_silent_novib_v1";
    public static final String CH_SALAH_ADVANCE_VIB = "noor_salah_adv_vib_v1";
    public static final String CH_SALAH_ADVANCE_NOVIB = "noor_salah_adv_novib_v1";

    public static final String CH_QURAN_CHIME_VIB = "noor_quran_chime_vib_v1";
    public static final String CH_QURAN_CHIME_NOVIB = "noor_quran_chime_novib_v1";
    public static final String CH_QURAN_SILENT_VIB = "noor_quran_silent_vib_v1";
    public static final String CH_QURAN_SILENT_NOVIB = "noor_quran_silent_novib_v1";

    public static final String CH_ADHAN_PLAYBACK = "noor_adhan_fgs_playback_v1";

    private static final long[] VIBRATION_SALAH = new long[]{0L, 320L, 180L, 420L};
    private static final long[] VIBRATION_QURAN = new long[]{0L, 220L, 140L, 220L};

    private NoorNotificationChannels() {}

    public static Uri rawAudioUri(Context context, int rawResId) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + context.getPackageName() + "/" + rawResId);
    }

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        AudioAttributes notifAttrs = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_NOTIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build();

        Uri shortAdhanUri = rawAudioUri(context, R.raw.adhan_short);
        Uri quranChimeUri = rawAudioUri(context, R.raw.quran_reminder_chime);

        // 1. Short Adhan channels
        createChannel(nm, CH_SALAH_SHORT_VIB, "Salah Alerts (Short Adhan + Vibrate)",
            "Prayer time notifications with brief Takbir audio and vibration",
            NotificationManager.IMPORTANCE_HIGH, shortAdhanUri, notifAttrs, true, VIBRATION_SALAH);
        createChannel(nm, CH_SALAH_SHORT_NOVIB, "Salah Alerts (Short Adhan)",
            "Prayer time notifications with brief Takbir audio without vibration",
            NotificationManager.IMPORTANCE_HIGH, shortAdhanUri, notifAttrs, false, null);

        // 2. Full Adhan alert channels (silent channel sound because NoorAdhanService plays full Adhan audio)
        createChannel(nm, CH_SALAH_FULL_VIB, "Salah Alerts (Full Adhan + Vibrate)",
            "High-priority prayer notifications accompanied by full Adhan audio",
            NotificationManager.IMPORTANCE_HIGH, null, null, true, VIBRATION_SALAH);
        createChannel(nm, CH_SALAH_FULL_NOVIB, "Salah Alerts (Full Adhan)",
            "High-priority prayer notifications accompanied by full Adhan audio without vibration",
            NotificationManager.IMPORTANCE_HIGH, null, null, false, null);

        // 3. Silent Salah channels
        createChannel(nm, CH_SALAH_SILENT_VIB, "Salah Alerts (Vibrate Only)",
            "Silent prayer notifications with gentle vibration",
            NotificationManager.IMPORTANCE_DEFAULT, null, null, true, VIBRATION_SALAH);
        createChannel(nm, CH_SALAH_SILENT_NOVIB, "Salah Alerts (Silent)",
            "Visual prayer notifications without sound or vibration",
            NotificationManager.IMPORTANCE_DEFAULT, null, null, false, null);

        // 4. Advance Reminder channels
        createChannel(nm, CH_SALAH_ADVANCE_VIB, "Salah Advance Reminders (Vibrate)",
            "Pre-prayer heads-up reminders with chime and vibration",
            NotificationManager.IMPORTANCE_HIGH, quranChimeUri, notifAttrs, true, VIBRATION_QURAN);
        createChannel(nm, CH_SALAH_ADVANCE_NOVIB, "Salah Advance Reminders",
            "Pre-prayer heads-up reminders with gentle chime",
            NotificationManager.IMPORTANCE_HIGH, quranChimeUri, notifAttrs, false, null);

        // 5. Quran Reminder channels
        createChannel(nm, CH_QURAN_CHIME_VIB, "Daily Quran Reminders (Chime + Vibrate)",
            "Morning and nightly Quran reading reminders with soft chime and vibration",
            NotificationManager.IMPORTANCE_HIGH, quranChimeUri, notifAttrs, true, VIBRATION_QURAN);
        createChannel(nm, CH_QURAN_CHIME_NOVIB, "Daily Quran Reminders (Chime)",
            "Morning and nightly Quran reading reminders with soft chime",
            NotificationManager.IMPORTANCE_HIGH, quranChimeUri, notifAttrs, false, null);
        createChannel(nm, CH_QURAN_SILENT_VIB, "Daily Quran Reminders (Vibrate Only)",
            "Silent Quran reminders with vibration",
            NotificationManager.IMPORTANCE_DEFAULT, null, null, true, VIBRATION_QURAN);
        createChannel(nm, CH_QURAN_SILENT_NOVIB, "Daily Quran Reminders (Silent)",
            "Silent visual Quran reminders",
            NotificationManager.IMPORTANCE_DEFAULT, null, null, false, null);

        // 6. Ongoing Adhan Foreground Playback channel
        createChannel(nm, CH_ADHAN_PLAYBACK, "Adhan Audio Playback",
            "Displays active Adhan playback controls",
            NotificationManager.IMPORTANCE_LOW, null, null, false, null);
    }

    private static void createChannel(
        NotificationManager nm,
        String id,
        String name,
        String desc,
        int importance,
        Uri soundUri,
        AudioAttributes attrs,
        boolean vibrate,
        long[] vibrationPattern
    ) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel ch = new NotificationChannel(id, name, importance);
        ch.setDescription(desc);
        ch.enableLights(true);
        ch.setLightColor(Color.parseColor("#0F3D34"));
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        ch.setSound(soundUri, attrs);
        ch.enableVibration(vibrate);
        if (vibrate && vibrationPattern != null) {
            ch.setVibrationPattern(vibrationPattern);
        }
        nm.createNotificationChannel(ch);
    }

    public static String pickSalahChannel(String soundMode, boolean vibrate) {
        if ("silent".equals(soundMode)) {
            return vibrate ? CH_SALAH_SILENT_VIB : CH_SALAH_SILENT_NOVIB;
        }
        if ("short_adhan".equals(soundMode)) {
            return vibrate ? CH_SALAH_SHORT_VIB : CH_SALAH_SHORT_NOVIB;
        }
        return vibrate ? CH_SALAH_FULL_VIB : CH_SALAH_FULL_NOVIB;
    }

    public static String pickAdvanceChannel(boolean vibrate) {
        return vibrate ? CH_SALAH_ADVANCE_VIB : CH_SALAH_ADVANCE_NOVIB;
    }

    public static String pickQuranChannel(String soundMode, boolean vibrate) {
        if ("silent".equals(soundMode)) {
            return vibrate ? CH_QURAN_SILENT_VIB : CH_QURAN_SILENT_NOVIB;
        }
        return vibrate ? CH_QURAN_CHIME_VIB : CH_QURAN_CHIME_NOVIB;
    }
}
