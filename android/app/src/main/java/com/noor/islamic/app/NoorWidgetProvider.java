package com.noor.islamic.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Looper;
import android.widget.RemoteViews;

import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class NoorWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_WIDGET_TICK = "com.noor.islamic.app.ACTION_WIDGET_TICK";
    public static final String WIDGET_PREFS = "noor_widget_prefs";
    public static final String KEY_LAT = "lat";
    public static final String KEY_LON = "lon";
    public static final String KEY_CITY = "city";
    public static final String KEY_SOURCE = "source";
    private static final String KEY_COUNTRY = "country";
    private static final String KEY_LAST_ACTIVE_CHECK_MS = "last_active_loc_check_ms";

    // Default fallback coordinates (Khulna, Bangladesh) before app location sync
    private static final double DEFAULT_LAT = 22.8456;
    private static final double DEFAULT_LON = 89.5403;
    private static final String DEFAULT_CITY = "Khulna";
    private static final long ACTIVE_GPS_POLL_INTERVAL_MS = 15L * 60L * 1000L;

    private static final ExecutorService WIDGET_BG_EXECUTOR = Executors.newSingleThreadExecutor();

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (appWidgetIds != null) {
            for (int appWidgetId : appWidgetIds) {
                updateSingleWidget(context, appWidgetManager, appWidgetId);
            }
        }
        scheduleNextMinuteTick(context);
        maybeRefreshDeviceLocationAsync(safeAppContext(context));
    }

    @Override
    public void onAppWidgetOptionsChanged(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId,
        Bundle newOptions
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        updateSingleWidget(context, appWidgetManager, appWidgetId);
        scheduleNextMinuteTick(context);
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        updateAllWidgets(context);
        scheduleNextMinuteTick(context);
        maybeRefreshDeviceLocationAsync(safeAppContext(context));
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        cancelScheduledTick(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null) return;
        String action = intent.getAction();
        if (ACTION_WIDGET_TICK.equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
            || Intent.ACTION_DATE_CHANGED.equals(action)
            || Intent.ACTION_LOCALE_CHANGED.equals(action)
            || Intent.ACTION_BOOT_COMPLETED.equals(action)
            || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            updateAllWidgets(context);
            scheduleNextMinuteTick(context);
            maybeRefreshDeviceLocationAsync(safeAppContext(context));
        }
    }

    private static Context safeAppContext(Context context) {
        Context app = context.getApplicationContext();
        return app != null ? app : context;
    }

    public static void saveLocation(Context context, double lat, double lon, String city) {
        saveLocation(context, lat, lon, city, "gps");
    }

    public static void saveLocation(Context context, double lat, double lon, String city, String source) {
        SharedPreferences prefs = context.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
        SharedPreferences.Editor ed = prefs.edit();
        ed.putString(KEY_LAT, String.valueOf(lat));
        ed.putString(KEY_LON, String.valueOf(lon));
        if (city != null && !city.trim().isEmpty()) {
            ed.putString(KEY_CITY, city.trim());
        }
        if (source != null && !source.trim().isEmpty()) {
            ed.putString(KEY_SOURCE, source.trim());
        }
        ed.apply();
    }

    public static void saveCountry(Context context, String country) {
        if (country == null || country.trim().isEmpty()) return;
        SharedPreferences prefs = context.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_COUNTRY, country.trim()).apply();
    }

    public static void updateAllWidgets(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            if (manager == null) return;
            ComponentName thisWidget = new ComponentName(context, NoorWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(thisWidget);
            if (ids == null || ids.length == 0) return;
            syncFromLastKnownLocationIfAllowed(context);
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
            scheduleNextMinuteTick(context);
        } catch (Exception ignored) {
        }
    }

    public static RemoteViews buildRemoteViews(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
        double lat = parseDoubleSafe(prefs.getString(KEY_LAT, null), DEFAULT_LAT);
        double lon = parseDoubleSafe(prefs.getString(KEY_LON, null), DEFAULT_LON);
        String city = prefs.getString(KEY_CITY, DEFAULT_CITY);
        String country = prefs.getString(KEY_COUNTRY, "");

        NoorPrayerCalculator.WidgetSnapshot snap = NoorPrayerCalculator.computeSnapshot(lat, lon, city, country);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.noor_widget_layout);
        try {
            views.setString(R.id.widget_clock, "setTimeZone", snap.timeZoneId);
        } catch (Exception ignored) {
        }

        views.setTextViewText(R.id.widget_location, snap.locationName);
        views.setTextViewText(R.id.widget_hijri_date, snap.hijriArabic);
        views.setTextViewText(R.id.widget_bangla_date, snap.banglaDate);
        views.setTextViewText(R.id.widget_iftar_time, snap.iftarTime);
        views.setTextViewText(R.id.widget_iftar_left, snap.iftarRemaining);
        views.setTextViewText(R.id.widget_sahri_time, snap.sahriTime);
        views.setTextViewText(R.id.widget_sahri_left, snap.sahriRemaining);
        views.setTextViewText(R.id.widget_upcoming_name, snap.currentPrayerLabel);
        views.setTextColor(
            R.id.widget_upcoming_name,
            Color.parseColor(snap.currentPrayerAccentHex)
        );
        views.setTextViewText(R.id.widget_upcoming_left, snap.currentPrayerRemaining);

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            piFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent launchPendingIntent = PendingIntent.getActivity(context, 0, launchIntent, piFlags);

        views.setOnClickPendingIntent(R.id.widget_root, launchPendingIntent);
        views.setOnClickPendingIntent(R.id.widget_header_card, launchPendingIntent);
        views.setOnClickPendingIntent(R.id.widget_times_card, launchPendingIntent);
        views.setOnClickPendingIntent(R.id.widget_upcoming_card, launchPendingIntent);
        views.setOnClickPendingIntent(R.id.widget_logo_container, launchPendingIntent);
        views.setOnClickPendingIntent(R.id.widget_app_logo, launchPendingIntent);

        return views;
    }

    private static boolean hasWidgetLocationPermission(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
        return context.checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || context.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @SuppressLint("MissingPermission")
    private static Location getBestLastKnownLocation(Context context) {
        if (!hasWidgetLocationPermission(context)) return null;
        try {
            LocationManager lm = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) return null;
            String[] providers = {
                LocationManager.GPS_PROVIDER,
                LocationManager.NETWORK_PROVIDER,
                LocationManager.PASSIVE_PROVIDER
            };
            Location best = null;
            for (String p : providers) {
                try {
                    if (!lm.isProviderEnabled(p)) continue;
                    Location loc = lm.getLastKnownLocation(p);
                    if (loc == null) continue;
                    if (best == null || loc.getTime() > best.getTime()) {
                        best = loc;
                    }
                } catch (Exception ignored) {
                }
            }
            return best;
        } catch (Exception ignored) {
            return null;
        }
    }

    private static void syncFromLastKnownLocationIfAllowed(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
            String source = prefs.getString(KEY_SOURCE, "gps");
            if ("manual".equals(source)) return;
            if (!hasWidgetLocationPermission(context)) return;

            Location fresh = getBestLastKnownLocation(context);
            if (fresh == null) return;
            applyNewDeviceLocation(safeAppContext(context), fresh);
        } catch (Exception ignored) {
        }
    }

    private static void applyNewDeviceLocation(Context appContext, Location loc) {
        if (loc == null) return;
        SharedPreferences prefs = appContext.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
        String source = prefs.getString(KEY_SOURCE, "gps");
        if ("manual".equals(source)) return;

        double storedLat = parseDoubleSafe(prefs.getString(KEY_LAT, null), DEFAULT_LAT);
        double storedLon = parseDoubleSafe(prefs.getString(KEY_LON, null), DEFAULT_LON);
        double newLat = loc.getLatitude();
        double newLon = loc.getLongitude();

        float[] results = new float[1];
        Location.distanceBetween(storedLat, storedLon, newLat, newLon, results);
        boolean movedEnough = results[0] >= 400f || "default".equals(source);
        if (!movedEnough) return;

        String existingCity = prefs.getString(KEY_CITY, DEFAULT_CITY);
        saveLocation(appContext, newLat, newLon, existingCity, "gps");
        NoorNotificationStore.updateLocation(appContext, newLat, newLon, existingCity, "", "", Double.NaN, "gps");
        NoorNotificationScheduler.scheduleAll(appContext);

        // Resolve updated city name off the UI thread via Android Geocoder
        WIDGET_BG_EXECUTOR.execute(() -> {
            String resolvedCity = reverseGeocodeCityName(appContext, newLat, newLon);
            if (resolvedCity != null && !resolvedCity.isEmpty() && !resolvedCity.equals(existingCity)) {
                SharedPreferences latestPrefs = appContext.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
                if (!"manual".equals(latestPrefs.getString(KEY_SOURCE, "gps"))) {
                    saveLocation(appContext, newLat, newLon, resolvedCity, "gps");
                    NoorNotificationStore.updateLocation(appContext, newLat, newLon, resolvedCity, "", "", Double.NaN, "gps");
                    NoorNotificationScheduler.scheduleAll(appContext);
                    refreshRemoteViewsDirect(appContext);
                }
            }
        });
    }

    @SuppressWarnings("deprecation")
    private static String reverseGeocodeCityName(Context context, double lat, double lon) {
        try {
            if (!Geocoder.isPresent()) return null;
            Geocoder geocoder = new Geocoder(context, Locale.ENGLISH);
            List<Address> addresses = geocoder.getFromLocation(lat, lon, 1);
            if (addresses != null && !addresses.isEmpty()) {
                Address addr = addresses.get(0);
                if (addr.getLocality() != null && !addr.getLocality().trim().isEmpty()) {
                    return addr.getLocality().trim();
                }
                if (addr.getSubAdminArea() != null && !addr.getSubAdminArea().trim().isEmpty()) {
                    return addr.getSubAdminArea().trim();
                }
                if (addr.getAdminArea() != null && !addr.getAdminArea().trim().isEmpty()) {
                    return addr.getAdminArea().trim();
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @SuppressLint("MissingPermission")
    @SuppressWarnings("deprecation")
    private static void maybeRefreshDeviceLocationAsync(Context appContext) {
        try {
            SharedPreferences prefs = appContext.getSharedPreferences(WIDGET_PREFS, Context.MODE_PRIVATE);
            if ("manual".equals(prefs.getString(KEY_SOURCE, "gps"))) return;
            if (!hasWidgetLocationPermission(appContext)) return;

            long now = System.currentTimeMillis();
            long lastCheck = prefs.getLong(KEY_LAST_ACTIVE_CHECK_MS, 0L);
            if (now - lastCheck < ACTIVE_GPS_POLL_INTERVAL_MS) return;

            prefs.edit().putLong(KEY_LAST_ACTIVE_CHECK_MS, now).apply();

            LocationManager lm = (LocationManager) appContext.getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) return;

            String provider = lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
                ? LocationManager.NETWORK_PROVIDER
                : (lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ? LocationManager.GPS_PROVIDER : null);
            if (provider == null) return;

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                lm.getCurrentLocation(provider, null, WIDGET_BG_EXECUTOR, loc -> {
                    if (loc != null) {
                        applyNewDeviceLocation(appContext, loc);
                        refreshRemoteViewsDirect(appContext);
                    }
                });
            } else {
                lm.requestSingleUpdate(provider, new LocationListener() {
                    @Override
                    public void onLocationChanged(Location loc) {
                        if (loc != null) {
                            applyNewDeviceLocation(appContext, loc);
                            refreshRemoteViewsDirect(appContext);
                        }
                    }

                    @Override
                    public void onStatusChanged(String provider, int status, Bundle extras) {}

                    @Override
                    public void onProviderEnabled(String provider) {}

                    @Override
                    public void onProviderDisabled(String provider) {}
                }, Looper.getMainLooper());
            }
        } catch (Exception ignored) {
        }
    }

    private static void refreshRemoteViewsDirect(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            if (manager == null) return;
            ComponentName thisWidget = new ComponentName(context, NoorWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(thisWidget);
            if (ids == null || ids.length == 0) return;
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
        } catch (Exception ignored) {
        }
    }

    private static void updateSingleWidget(Context context, AppWidgetManager manager, int widgetId) {
        try {
            RemoteViews views = buildRemoteViews(context);
            manager.updateAppWidget(widgetId, views);
        } catch (Exception ignored) {
        }
    }

    private static double parseDoubleSafe(String raw, double fallback) {
        if (raw == null || raw.trim().isEmpty()) return fallback;
        try {
            double v = Double.parseDouble(raw.trim());
            return Double.isNaN(v) || Double.isInfinite(v) ? fallback : v;
        } catch (Exception ignored) {
            return fallback;
        }
    }

    private static PendingIntent getTickPendingIntent(Context context) {
        Intent tickIntent = new Intent(context, NoorWidgetProvider.class);
        tickIntent.setAction(ACTION_WIDGET_TICK);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(context, 101, tickIntent, flags);
    }

    private static void scheduleNextMinuteTick(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            if (manager == null) return;
            int[] ids = manager.getAppWidgetIds(new ComponentName(context, NoorWidgetProvider.class));
            if (ids == null || ids.length == 0) return;

            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;

            long now = System.currentTimeMillis();
            long nextMinuteMs = ((now / 60000L) + 1L) * 60000L + 500L;
            PendingIntent pi = getTickPendingIntent(context);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.RTC, nextMinuteMs, pi);
            } else {
                am.set(AlarmManager.RTC, nextMinuteMs, pi);
            }
        } catch (Exception ignored) {
        }
    }

    private static void cancelScheduledTick(Context context) {
        try {
            AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (am != null) {
                am.cancel(getTickPendingIntent(context));
            }
        } catch (Exception ignored) {
        }
    }
}
