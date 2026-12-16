package com.noor.islamic.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.job.JobParameters;
import android.app.job.JobService;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationManager;
import android.os.Build;

import org.json.JSONObject;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class NoorRescheduleJobService extends JobService {

    private static final ExecutorService JOB_EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public boolean onStartJob(final JobParameters params) {
        final Context appCtx = getApplicationContext();
        JOB_EXECUTOR.execute(() -> {
            try {
                refreshPassiveLocationIfAuto(appCtx);
                NoorNotificationScheduler.scheduleAll(appCtx);
                NoorWidgetProvider.updateAllWidgets(appCtx);
            } catch (Exception ignored) {
            } finally {
                jobFinished(params, false);
            }
        });
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }

    @SuppressLint("MissingPermission")
    private static void refreshPassiveLocationIfAuto(Context context) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                boolean hasFine = context.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                boolean hasCoarse = context.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                if (!hasFine && !hasCoarse) return;
            }

            JSONObject cfg = NoorNotificationStore.loadSettings(context);
            JSONObject locObj = cfg.optJSONObject("location");
            String source = locObj != null ? locObj.optString("source", "default") : "default";
            if ("manual".equalsIgnoreCase(source)) return;

            LocationManager lm = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) return;
            String[] providers = {
                LocationManager.GPS_PROVIDER,
                LocationManager.NETWORK_PROVIDER,
                LocationManager.PASSIVE_PROVIDER
            };
            Location best = null;
            for (String p : providers) {
                try {
                    if (!lm.isProviderEnabled(p)) continue;
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (best == null || l.getTime() > best.getTime())) {
                        best = l;
                    }
                } catch (Exception ignored) {
                }
            }
            if (best == null) return;

            double oldLat = locObj != null ? locObj.optDouble("latitude", 22.8456) : 22.8456;
            double oldLon = locObj != null ? locObj.optDouble("longitude", 89.5403) : 89.5403;
            float[] dist = new float[1];
            Location.distanceBetween(oldLat, oldLon, best.getLatitude(), best.getLongitude(), dist);

            if (dist[0] >= 1000f || "default".equalsIgnoreCase(source)) {
                NoorNotificationStore.updateLocation(
                    context,
                    best.getLatitude(),
                    best.getLongitude(),
                    null,
                    null,
                    null,
                    Double.NaN,
                    "gps"
                );
            }
        } catch (Exception ignored) {
        }
    }
}
