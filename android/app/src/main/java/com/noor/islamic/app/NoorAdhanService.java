package com.noor.islamic.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

public class NoorAdhanService extends Service {

    public static final String ACTION_PLAY_ADHAN = "com.noor.islamic.app.ACTION_FGS_PLAY_ADHAN";
    public static final String ACTION_STOP_ADHAN = "com.noor.islamic.app.ACTION_FGS_STOP_ADHAN";

    public static final String EXTRA_TRACK_ID = "track_id";
    public static final String EXTRA_TITLE = "notif_title";
    public static final String EXTRA_BODY = "notif_body";
    public static final String EXTRA_VIBRATE = "vibrate";
    public static final String EXTRA_IS_PREVIEW = "is_preview";

    private static final int FGS_NOTIF_ID = 4101;
    private static final long MAX_PLAYBACK_MS = 6L * 60L * 1000L;

    private MediaPlayer mediaPlayer;
    private AudioManager audioManager;
    private AudioFocusRequest focusRequest;
    private PowerManager.WakeLock wakeLock;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private volatile boolean isRunningForeground = false;

    private final Runnable maxTimeoutRunnable = this::stopPlaybackAndSelf;

    private final AudioManager.OnAudioFocusChangeListener focusChangeListener = focusChange -> {
        if (focusChange == AudioManager.AUDIOFOCUS_LOSS
            || focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            stopPlaybackAndSelf();
        } else if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK && mediaPlayer != null) {
            try {
                mediaPlayer.setVolume(0.25f, 0.25f);
            } catch (Exception ignored) {
            }
        } else if (focusChange == AudioManager.AUDIOFOCUS_GAIN && mediaPlayer != null) {
            try {
                mediaPlayer.setVolume(1.0f, 1.0f);
            } catch (Exception ignored) {
            }
        }
    };

    public static int resolveRawAudioResId(String trackId) {
        if ("adhan_madinah".equals(trackId)) return R.raw.adhan_madinah;
        if ("adhan_classic".equals(trackId)) return R.raw.adhan_classic;
        if ("adhan_short".equals(trackId)) return R.raw.adhan_short;
        if ("quran_chime".equals(trackId)) return R.raw.quran_reminder_chime;
        return R.raw.adhan_makkah;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        NoorNotificationChannels.ensureChannels(this);

        if (intent == null || ACTION_STOP_ADHAN.equals(intent.getAction())) {
            stopPlaybackAndSelf();
            return START_NOT_STICKY;
        }

        String trackId = intent.getStringExtra(EXTRA_TRACK_ID);
        if (trackId == null || trackId.trim().isEmpty()) trackId = "adhan_makkah";

        String title = intent.getStringExtra(EXTRA_TITLE);
        if (title == null || title.trim().isEmpty()) title = "Salah Time • Adhan";

        String body = intent.getStringExtra(EXTRA_BODY);
        if (body == null || body.trim().isEmpty()) body = "Allahu Akbar — Time for prayer.";

        boolean isPreview = intent.getBooleanExtra(EXTRA_IS_PREVIEW, false);

        Notification notif = buildOngoingAdhanNotification(title, body);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(
                    FGS_NOTIF_ID,
                    notif,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
                );
            } else {
                startForeground(FGS_NOTIF_ID, notif);
            }
            isRunningForeground = true;
        } catch (Exception ignored) {
            stopSelf();
            return START_NOT_STICKY;
        }

        // Respect phone Silent / Vibrate ringer mode for scheduled prayer notifications (allow preview when user explicitly taps Play)
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (!isPreview && audioManager != null && audioManager.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) {
            // Keep visible standard alert instead of foreground playback in silent/vibrate mode
            stopForegroundCompat(true);
            NoorNotificationReceiver.postStandardSalahNotification(
                this,
                FGS_NOTIF_ID + 10,
                title,
                body,
                "silent",
                intent.getBooleanExtra(EXTRA_VIBRATE, true),
                0
            );
            stopSelf();
            return START_NOT_STICKY;
        }

        startAudioTrack(resolveRawAudioResId(trackId));
        return START_NOT_STICKY;
    }

    private Notification buildOngoingAdhanNotification(String title, String body) {
        Intent tapIntent = new Intent(this, MainActivity.class);
        tapIntent.putExtra("noor_target_mode", "salat");
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent tapPi = PendingIntent.getActivity(
            this,
            4201,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent stopIntent = new Intent(this, NoorAdhanService.class);
        stopIntent.setAction(ACTION_STOP_ADHAN);
        PendingIntent stopPi = PendingIntent.getService(
            this,
            4202,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
            ? new Notification.Builder(this, NoorNotificationChannels.CH_ADHAN_PLAYBACK)
            : new Notification.Builder(this);

        builder.setSmallIcon(R.drawable.ic_stat_noor_salah)
            .setContentTitle(title)
            .setContentText(body)
            .setContentIntent(tapPi)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setColor(Color.parseColor("#0F3D34"))
            .setVisibility(Notification.VISIBILITY_PUBLIC);

        try {
            Bitmap logo = BitmapFactory.decodeResource(getResources(), R.drawable.noor_widget_logo);
            if (logo != null) builder.setLargeIcon(logo);
        } catch (Exception ignored) {
        }

        Notification.Action stopAction = new Notification.Action.Builder(
            Icon.createWithResource(this, R.drawable.ic_stat_noor_salah),
            "Stop Adhan",
            stopPi
        ).build();
        builder.addAction(stopAction);

        builder.setStyle(new Notification.BigTextStyle().bigText(body));
        return builder.build();
    }

    private void startAudioTrack(int rawResId) {
        releaseMediaPlayerOnly();
        acquireShortWakeLock();

        try {
            if (audioManager != null) {
                AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    focusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                        .setAudioAttributes(attrs)
                        .setAcceptsDelayedFocusGain(false)
                        .setOnAudioFocusChangeListener(focusChangeListener)
                        .build();
                    audioManager.requestAudioFocus(focusRequest);
                } else {
                    @SuppressWarnings("deprecation")
                    int ignored = audioManager.requestAudioFocus(
                        focusChangeListener,
                        AudioManager.STREAM_ALARM,
                        AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
                    );
                }
            }

            mediaPlayer = MediaPlayer.create(this, rawResId);
            if (mediaPlayer == null) {
                stopPlaybackAndSelf();
                return;
            }
            mediaPlayer.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            );
            mediaPlayer.setVolume(1.0f, 1.0f);
            mediaPlayer.setOnCompletionListener(mp -> stopPlaybackAndSelf());
            mediaPlayer.setOnErrorListener((mp, what, extra) -> {
                stopPlaybackAndSelf();
                return true;
            });
            mediaPlayer.start();

            handler.removeCallbacks(maxTimeoutRunnable);
            handler.postDelayed(maxTimeoutRunnable, MAX_PLAYBACK_MS);
        } catch (Exception ignored) {
            stopPlaybackAndSelf();
        }
    }

    private void acquireShortWakeLock() {
        try {
            if (wakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Noor:AdhanPlayback");
                    wakeLock.setReferenceCounted(false);
                }
            }
            if (wakeLock != null && !wakeLock.isHeld()) {
                wakeLock.acquire(MAX_PLAYBACK_MS);
            }
        } catch (Exception ignored) {
        }
    }

    private void releaseWakeLock() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        } catch (Exception ignored) {
        }
    }

    private void releaseMediaPlayerOnly() {
        handler.removeCallbacks(maxTimeoutRunnable);
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.stop();
                }
            } catch (Exception ignored) {
            }
            try {
                mediaPlayer.release();
            } catch (Exception ignored) {
            }
            mediaPlayer = null;
        }
    }

    private void abandonFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusRequest != null) {
                audioManager.abandonAudioFocusRequest(focusRequest);
            } else {
                @SuppressWarnings("deprecation")
                int ignored = audioManager.abandonAudioFocus(focusChangeListener);
            }
        } catch (Exception ignored) {
        }
        focusRequest = null;
    }

    @SuppressWarnings("deprecation")
    private void stopForegroundCompat(boolean removeNotification) {
        if (!isRunningForeground) return;
        isRunningForeground = false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                stopForeground(removeNotification ? STOP_FOREGROUND_REMOVE : STOP_FOREGROUND_DETACH);
            } else {
                stopForeground(removeNotification);
            }
        } catch (Exception ignored) {
        }
    }

    private void stopPlaybackAndSelf() {
        releaseMediaPlayerOnly();
        abandonFocus();
        releaseWakeLock();
        stopForegroundCompat(true);
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            try {
                nm.cancel(FGS_NOTIF_ID);
            } catch (Exception ignored) {
            }
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        releaseMediaPlayerOnly();
        abandonFocus();
        releaseWakeLock();
        stopForegroundCompat(true);
        super.onDestroy();
    }
}
