package com.noor.islamic.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.Dialog;
import android.app.DownloadManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Typeface;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.MediaScannerConnection;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.os.Message;
import android.os.PowerManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.Gravity;
import android.view.Surface;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CompletionService;
import java.util.concurrent.ExecutorCompletionService;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

public class MainActivity extends Activity implements SensorEventListener {

    private static final String PRIMARY_LIVE_URL = "https://nurapp03.ai.studio";
    private static final String SECONDARY_LIVE_URL =
        "https://nurapp-subtle-arabic-grammar-morphology-anal-obbe-571087977536.asia-southeast1.run.app";
    private static final String LEGACY_LIVE_URL = SECONDARY_LIVE_URL;

    private static final String PREFS_NAME = "noor_live_prefs";
    private static final String KEY_CUSTOM_SERVER_URL = "custom_server_url";
    private static final String KEY_LAST_LIVE_URL = "last_live_url";

    private static final String OFFLINE_HOST = "appassets.androidplatform.net";
    private static final String OFFLINE_URL = "https://" + OFFLINE_HOST + "/index.html";
    private static final int REQ_LOCATION = 1001;
    private static final int REQ_FILE_CHOOSER = 1002;
    private static final int REQ_POST_NOTIFICATIONS = 1003;
    private static final long LIVE_CONNECT_TIMEOUT_MS = 15000L;
    private static final float SENSOR_LOWPASS_ALPHA = 0.18f;

    private WebView webView;
    private LinearLayout loadingOverlay;
    private GeolocationPermissions.Callback pendingGeoCallback;
    private String pendingGeoOrigin;
    private ValueCallback<Uri[]> pendingFileChooserCallback;
    private volatile Location lastFreshNativeLocation;
    private volatile String pendingDeepLinkMode = null;
    private MediaPlayer previewMediaPlayer;

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService bgExecutor = Executors.newFixedThreadPool(6);
    private ConnectivityManager.NetworkCallback networkCallback;
    private HandlerThread compassSensorThread;
    private Handler compassSensorHandler;
    private volatile int cachedDisplayRotation = Surface.ROTATION_0;
    private final AtomicBoolean compassJsDispatchPending = new AtomicBoolean(false);
    private int activePopupCount = 0;
    private boolean hasClearedWindowBg = false;
    private long lastResumeBackgroundSyncMs = 0L;
    private static final long RESUME_SYNC_MIN_INTERVAL_MS = 5L * 60L * 1000L;

    private SensorManager sensorManager;
    private Sensor rotationVectorSensor;
    private Sensor geomagneticRotationVectorSensor;
    private Sensor accelerometerSensor;
    private Sensor magnetometerSensor;
    private Sensor legacyOrientationSensor;

    private final float[] lastAccel = new float[3];
    private final float[] lastMagnet = new float[3];
    private boolean hasAccelData = false;
    private boolean hasMagnetData = false;
    private final float[] rotationMatrix = new float[9];
    private final float[] displayRemappedMatrix = new float[9];
    private final float[] uprightRemappedMatrix = new float[9];
    private final float[] orientationAngles = new float[3];

    private float rvHeading = -1f;
    private long lastRvTimeMs = 0L;
    private int rvAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_HIGH;
    private float geoHeading = -1f;
    private long lastGeoTimeMs = 0L;
    private int geoAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_HIGH;
    private float amHeading = -1f;
    private long lastAmTimeMs = 0L;
    private int magAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;
    private float lastMagFieldUt = -1f;
    private float legacyHeading = -1f;
    private long lastLegacyTimeMs = 0L;

    private long lastCompassDispatchMs = 0L;
    private volatile float lastCompassHeading = -1f;
    private volatile String lastCompassSource = "none";
    private volatile boolean lastNeedsCalibration = false;

    private volatile String currentLiveBaseUrl = PRIMARY_LIVE_URL;
    private boolean isUsingOfflineFallback = false;
    private boolean hasLoadedLiveOnce = false;
    private boolean isConnectingLive = false;
    private List<String> activeLiveCandidates = new ArrayList<>();
    private int activeLiveCandidateIdx = 0;
    private boolean currentLoadForceFresh = false;
    private TextToSpeech arabicTts;
    private volatile boolean isArabicTtsReady = false;
    private volatile boolean isArabicTtsInitializing = false;
    private volatile String pendingTtsUtterance = null;
    private ClipboardManager clipboardManager;
    private volatile boolean isCompassScreenActive = false;

    private final Runnable scheduleNotificationsRunnable = new Runnable() {
        @Override
        public void run() {
            if (isFinishing()) return;
            bgExecutor.execute(() -> {
                try {
                    NoorNotificationChannels.ensureChannels(MainActivity.this);
                    NoorNotificationScheduler.scheduleAll(MainActivity.this);
                } catch (Exception ignored) {
                }
            });
        }
    };

    private void scheduleAllNotificationsDebounced(long delayMs) {
        mainHandler.removeCallbacks(scheduleNotificationsRunnable);
        mainHandler.postDelayed(scheduleNotificationsRunnable, Math.max(150L, delayMs));
    }

    private final Runnable liveTimeoutRunnable = new Runnable() {
        @Override
        public void run() {
            if (isConnectingLive && !hasLoadedLiveOnce && !isUsingOfflineFallback) {
                tryNextLiveCandidateOrFallback();
            }
        }
    };

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        if (window != null) {
            window.setStatusBarColor(Color.parseColor("#FCFBF4"));
            window.setNavigationBarColor(Color.parseColor("#FFFEFA"));
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                View decor = window.getDecorView();
                if (decor != null) {
                    int flags = decor.getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    }
                    decor.setSystemUiVisibility(flags);
                }
            }
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#FCFBF4"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FCFBF4"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setNestedScrollingEnabled(false);
        // Use default LAYER_TYPE_NONE with android:hardwareAccelerated="true" to avoid extra full-screen GPU FBO copy lag
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        }
        root.addView(webView, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        loadingOverlay = buildLoadingOverlay();
        root.addView(loadingOverlay, new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        setContentView(root);
        clipboardManager = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        cachedDisplayRotation = getDisplayRotationSafe();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(true);
        settings.setUserAgentString(
            "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"
        );
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            settings.setOffscreenPreRaster(false);
        }

        webView.addJavascriptInterface(new CompassBridge(), "NoorCompass");
        attachDownloadHandler(webView);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            cookieManager.setAcceptThirdPartyCookies(webView, true);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && OFFLINE_HOST.equalsIgnoreCase(uri.getHost())) {
                    return serveLocalAsset(uri.getPath());
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                String scheme = uri.getScheme();
                if (scheme != null) {
                    String lowerScheme = scheme.toLowerCase();
                    if (!"http".equals(lowerScheme) && !"https".equals(lowerScheme)) {
                        try {
                            Intent intent = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
                            if (intent != null) {
                                startActivity(intent);
                                return true;
                            }
                        } catch (Exception ignored) {
                            try {
                                startActivity(new Intent(Intent.ACTION_VIEW, uri));
                                return true;
                            } catch (Exception ignored2) {
                            }
                        }
                        return true;
                    }
                }
                String host = uri.getHost();
                if (host == null) return false;
                String lowerHost = host.toLowerCase();
                if (OFFLINE_HOST.equals(lowerHost)
                    || lowerHost.endsWith(".ai.studio")
                    || lowerHost.endsWith(".run.app")
                    || lowerHost.endsWith(".firebaseapp.com")
                    || lowerHost.endsWith(".web.app")
                    || lowerHost.endsWith(".googleapis.com")
                    || lowerHost.endsWith(".google.com")
                    || lowerHost.endsWith(".gstatic.com")
                    || lowerHost.endsWith(".googleusercontent.com")
                    || isConfiguredCustomHost(lowerHost)
                    || lowerHost.equals("localhost")
                    || lowerHost.startsWith("192.168.")
                    || lowerHost.startsWith("10.")) {
                    return false;
                }
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, uri);
                    startActivity(intent);
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                super.onPageCommitVisible(view, url);
                markTargetUrlVisibleIfReady(url);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url != null) {
                    if (isLiveAppUrl(url)) {
                        hasLoadedLiveOnce = true;
                        isConnectingLive = false;
                        isUsingOfflineFallback = false;
                        cancelStartupTimers();
                        hideLoadingOverlay();
                        flushCookiesAsync();
                        pushLatestCompassHeadingToPage();
                        dispatchPendingDeepLinkToPage();
                    } else if (url.contains(OFFLINE_HOST)) {
                        isConnectingLive = false;
                        cancelStartupTimers();
                        hideLoadingOverlay();
                        pushLatestCompassHeadingToPage();
                        dispatchPendingDeepLinkToPage();
                    } else if (url.contains("accounts.google.com") || url.contains("__cookie_check.html")) {
                        cancelStartupTimers();
                        hideLoadingOverlay();
                    }
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request != null && request.isForMainFrame() && !isUsingOfflineFallback) {
                    Uri uri = request.getUrl();
                    if (uri != null && !OFFLINE_HOST.equalsIgnoreCase(uri.getHost())) {
                        tryNextLiveCandidateOrFallback();
                    }
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {
                super.onReceivedHttpError(view, request, errorResponse);
                if (request != null && request.isForMainFrame() && errorResponse != null
                    && errorResponse.getStatusCode() >= 500 && !isUsingOfflineFallback) {
                    Uri uri = request.getUrl();
                    if (uri != null && !OFFLINE_HOST.equalsIgnoreCase(uri.getHost())) {
                        tryNextLiveCandidateOrFallback();
                    }
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view == webView) {
                    try {
                        ViewGroup parent = (ViewGroup) webView.getParent();
                        if (parent != null) {
                            parent.removeView(webView);
                        }
                        webView.destroy();
                    } catch (Exception ignored) {
                    }
                    webView = null;
                    recreate();
                    return true;
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                super.onProgressChanged(view, newProgress);
                if (newProgress >= 35) {
                    markTargetUrlVisibleIfReady(view.getUrl());
                }
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (hasLocationPermission()) {
                    callback.invoke(origin, true, false);
                } else {
                    pendingGeoOrigin = origin;
                    pendingGeoCallback = callback;
                    requestPermissions(
                        new String[]{
                            Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION
                        },
                        REQ_LOCATION
                    );
                }
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    request.grant(request.getResources());
                }
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (pendingFileChooserCallback != null) {
                    pendingFileChooserCallback.onReceiveValue(null);
                    pendingFileChooserCallback = null;
                }
                pendingFileChooserCallback = filePathCallback;
                try {
                    Intent chooserIntent = (fileChooserParams != null)
                        ? fileChooserParams.createIntent()
                        : new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                    startActivityForResult(chooserIntent, REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception ignored) {
                    pendingFileChooserCallback = null;
                    return false;
                }
            }

            @SuppressLint("SetJavaScriptEnabled")
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                if (resultMsg == null || !(resultMsg.obj instanceof WebView.WebViewTransport)) {
                    return false;
                }
                final Dialog popupDialog = new Dialog(MainActivity.this, android.R.style.Theme_DeviceDefault_NoActionBar);
                Window dialogWin = popupDialog.getWindow();
                if (dialogWin != null) {
                    dialogWin.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
                    dialogWin.setStatusBarColor(Color.parseColor("#FAF3E3"));
                }

                float density = getResources().getDisplayMetrics().density;
                LinearLayout popupRoot = new LinearLayout(MainActivity.this);
                popupRoot.setOrientation(LinearLayout.VERTICAL);
                popupRoot.setBackgroundColor(Color.parseColor("#FCFBF4"));

                LinearLayout topBar = new LinearLayout(MainActivity.this);
                topBar.setOrientation(LinearLayout.HORIZONTAL);
                topBar.setGravity(Gravity.CENTER_VERTICAL);
                topBar.setBackgroundColor(Color.parseColor("#FAF3E3"));
                int padH = Math.round(14 * density);
                int padV = Math.round(10 * density);
                topBar.setPadding(padH, padV, padH, padV);

                TextView barTitle = new TextView(MainActivity.this);
                barTitle.setText("Noor • Secure Google Sign-In");
                barTitle.setTextColor(Color.parseColor("#0F3D34"));
                barTitle.setTextSize(14f);
                barTitle.setTypeface(Typeface.DEFAULT_BOLD);
                LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(
                    0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f
                );
                topBar.addView(barTitle, titleLp);

                TextView closeBtn = new TextView(MainActivity.this);
                closeBtn.setText("Close ✕");
                closeBtn.setTextColor(Color.parseColor("#0F3D34"));
                closeBtn.setTextSize(13f);
                closeBtn.setTypeface(Typeface.DEFAULT_BOLD);
                closeBtn.setPadding(Math.round(10 * density), Math.round(6 * density), Math.round(10 * density), Math.round(6 * density));
                closeBtn.setOnClickListener(v -> {
                    try {
                        popupDialog.dismiss();
                    } catch (Exception ignored) {
                    }
                });
                topBar.addView(closeBtn);
                popupRoot.addView(topBar, new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ));

                final WebView popupWebView = new WebView(MainActivity.this);
                WebSettings popSettings = popupWebView.getSettings();
                popSettings.setJavaScriptEnabled(true);
                popSettings.setDomStorageEnabled(true);
                popSettings.setDatabaseEnabled(true);
                popSettings.setUseWideViewPort(true);
                popSettings.setLoadWithOverviewMode(true);
                popSettings.setCacheMode(WebSettings.LOAD_DEFAULT);
                popSettings.setJavaScriptCanOpenWindowsAutomatically(true);
                popSettings.setSupportMultipleWindows(false);
                popSettings.setUserAgentString(
                    "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"
                );
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    popSettings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
                }
                CookieManager cm = CookieManager.getInstance();
                cm.setAcceptCookie(true);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    cm.setAcceptThirdPartyCookies(popupWebView, true);
                }
                popupWebView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                        Uri u = req.getUrl();
                        if (u == null) return false;
                        String scheme = u.getScheme();
                        if (scheme != null && !"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
                            try {
                                Intent intent = Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME);
                                if (intent != null) {
                                    startActivity(intent);
                                }
                            } catch (Exception ignored) {
                                try {
                                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                                } catch (Exception ignored2) {
                                }
                            }
                            return true;
                        }
                        return false;
                    }

                    @Override
                    public void onPageFinished(WebView v, String url) {
                        super.onPageFinished(v, url);
                        flushCookiesAsync();
                    }
                });
                attachDownloadHandler(popupWebView);
                popupWebView.setWebChromeClient(new WebChromeClient() {
                    @Override
                    public void onCloseWindow(WebView window) {
                        flushCookiesAsync();
                        try {
                            popupDialog.dismiss();
                        } catch (Exception ignored) {
                        }
                        try {
                            window.destroy();
                        } catch (Exception ignored) {
                        }
                    }
                });

                popupRoot.addView(popupWebView, new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    0,
                    1f
                ));
                popupDialog.setContentView(popupRoot);
                popupDialog.setOnKeyListener((dialog, keyCode, event) -> {
                    if (keyCode == android.view.KeyEvent.KEYCODE_BACK
                        && event.getAction() == android.view.KeyEvent.ACTION_UP
                        && popupWebView.canGoBack()) {
                        popupWebView.goBack();
                        return true;
                    }
                    return false;
                });
                popupDialog.setOnDismissListener(d -> {
                    activePopupCount = Math.max(0, activePopupCount - 1);
                    flushCookiesAsync();
                    try {
                        popupWebView.destroy();
                    } catch (Exception ignored) {
                    }
                });
                activePopupCount++;
                popupDialog.show();
                WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                transport.setWebView(popupWebView);
                resultMsg.sendToTarget();
                return true;
            }
        });

        initCompassSensors();
        registerConnectivityMonitor();
        extractDeepLinkFromIntent(getIntent());
        scheduleAllNotificationsDebounced(2600L);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
            hideLoadingOverlay();
            dispatchPendingDeepLinkToPage();
        } else {
            connectToBestSource();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        extractDeepLinkFromIntent(intent);
        dispatchPendingDeepLinkToPage();
    }

    private void extractDeepLinkFromIntent(Intent intent) {
        if (intent == null) return;
        String target = intent.getStringExtra("noor_target_mode");
        if (target != null && !target.trim().isEmpty()) {
            pendingDeepLinkMode = target.trim();
        }
    }

    private String appendDeepLinkQueryIfNeeded(String baseUrl) {
        String mode = pendingDeepLinkMode;
        if (mode == null || mode.isEmpty()) return baseUrl;
        String sep = baseUrl.contains("?") ? "&" : "?";
        return baseUrl + sep + "tab=" + Uri.encode(mode);
    }

    private void dispatchPendingDeepLinkToPage() {
        final String mode = pendingDeepLinkMode;
        if (mode == null || mode.isEmpty() || webView == null) return;
        final String js = "window.__noorInitialTab=" + JSONObject.quote(mode)
            + ";window.dispatchEvent(new CustomEvent('noorDeepLink',{detail:{mode:" + JSONObject.quote(mode) + "}}));";
        mainHandler.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript(js, null);
                pendingDeepLinkMode = null;
            }
        });
    }

    private synchronized void ensureArabicTtsInitialized() {
        if (arabicTts != null || isArabicTtsInitializing) return;
        isArabicTtsInitializing = true;
        try {
            arabicTts = new TextToSpeech(getApplicationContext(), status -> {
                isArabicTtsInitializing = false;
                if (status == TextToSpeech.SUCCESS && arabicTts != null) {
                    int langResult = arabicTts.setLanguage(new Locale("ar", "SA"));
                    if (langResult == TextToSpeech.LANG_MISSING_DATA
                        || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
                        langResult = arabicTts.setLanguage(new Locale("ar"));
                    }
                    arabicTts.setSpeechRate(0.84f);
                    arabicTts.setPitch(1.0f);
                    isArabicTtsReady = langResult != TextToSpeech.LANG_NOT_SUPPORTED
                        && langResult != TextToSpeech.LANG_MISSING_DATA;
                    String queued = pendingTtsUtterance;
                    pendingTtsUtterance = null;
                    if (isArabicTtsReady && queued != null && !queued.isEmpty()) {
                        speakArabicInternal(queued);
                    }
                } else {
                    isArabicTtsReady = false;
                    pendingTtsUtterance = null;
                }
            });
        } catch (Exception ignored) {
            isArabicTtsInitializing = false;
            isArabicTtsReady = false;
            pendingTtsUtterance = null;
        }
    }

    private boolean speakArabicInternal(String clean) {
        if (arabicTts == null || !isArabicTtsReady) return false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                arabicTts.speak(clean, TextToSpeech.QUEUE_FLUSH, null, "noor_tts_" + System.currentTimeMillis());
            } else {
                @SuppressWarnings("deprecation")
                int ignored = arabicTts.speak(clean, TextToSpeech.QUEUE_FLUSH, null);
            }
            return true;
        } catch (Exception ignored) {
            return false;
        }
    }

    private SharedPreferences getLivePrefs() {
        return getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    private boolean isConfiguredCustomHost(String lowerHost) {
        String custom = getLivePrefs().getString(KEY_CUSTOM_SERVER_URL, "");
        if (custom == null || custom.trim().isEmpty()) return false;
        try {
            Uri parsed = Uri.parse(custom.trim());
            String customHost = parsed.getHost();
            return customHost != null && customHost.equalsIgnoreCase(lowerHost);
        } catch (Exception ignored) {
            return false;
        }
    }

    private boolean isLiveAppUrl(String url) {
        if (url == null) return false;
        try {
            Uri uri = Uri.parse(url);
            String host = uri.getHost();
            if (host == null) return false;
            String lower = host.toLowerCase();
            if (OFFLINE_HOST.equals(lower) || lower.contains("accounts.google.com")) {
                return false;
            }
            return lower.endsWith(".run.app")
                || lower.endsWith(".ai.studio")
                || isConfiguredCustomHost(lower)
                || lower.startsWith("192.168.")
                || lower.startsWith("10.");
        } catch (Exception ignored) {
            return false;
        }
    }

    private void markTargetUrlVisibleIfReady(String url) {
        if (url == null) return;
        if (isLiveAppUrl(url)) {
            hasLoadedLiveOnce = true;
            isConnectingLive = false;
            isUsingOfflineFallback = false;
            cancelStartupTimers();
            hideLoadingOverlay();
        } else if (url.contains(OFFLINE_HOST)) {
            isConnectingLive = false;
            cancelStartupTimers();
            hideLoadingOverlay();
        }
    }

    private void cancelStartupTimers() {
        mainHandler.removeCallbacks(liveTimeoutRunnable);
    }

    private void flushCookiesAsync() {
        bgExecutor.execute(() -> {
            try {
                CookieManager.getInstance().flush();
            } catch (Exception ignored) {
            }
        });
    }

    private LinearLayout buildLoadingOverlay() {
        LinearLayout container = new LinearLayout(this);
        container.setOrientation(LinearLayout.VERTICAL);
        container.setGravity(Gravity.CENTER);
        container.setBackgroundColor(Color.parseColor("#FCFBF4"));
        container.setPadding(48, 48, 48, 48);

        float density = getResources().getDisplayMetrics().density;
        int iconSize = Math.round(96 * density);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.noor_widget_logo);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(iconSize, iconSize);
        container.addView(logo, logoParams);

        TextView title = new TextView(this);
        title.setText("نُـــــور | NOOR");
        title.setTextColor(Color.parseColor("#0F3D34"));
        title.setTextSize(22f);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        titleParams.topMargin = Math.round(18 * density);
        container.addView(title, titleParams);

        ProgressBar spinner = new ProgressBar(this);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            spinner.setIndeterminateTintList(ColorStateList.valueOf(Color.parseColor("#0F3D34")));
        }
        int spinnerSize = Math.round(28 * density);
        LinearLayout.LayoutParams spParams = new LinearLayout.LayoutParams(spinnerSize, spinnerSize);
        spParams.topMargin = Math.round(22 * density);
        container.addView(spinner, spParams);

        return container;
    }

    private void hideLoadingOverlay() {
        if (!hasClearedWindowBg) {
            hasClearedWindowBg = true;
            Window window = getWindow();
            if (window != null) {
                // Eliminate one full-screen GPU overdraw layer behind the opaque WebView
                window.setBackgroundDrawable(null);
            }
        }
        if (loadingOverlay != null && loadingOverlay.getVisibility() == View.VISIBLE) {
            loadingOverlay.animate()
                .alpha(0f)
                .setDuration(150)
                .withEndAction(() -> loadingOverlay.setVisibility(View.GONE))
                .start();
        }
    }

    private void showLoadingOverlay() {
        if (loadingOverlay != null) {
            loadingOverlay.animate().cancel();
            loadingOverlay.setAlpha(1f);
            loadingOverlay.setVisibility(View.VISIBLE);
        }
    }

    private boolean hasInternetConnection() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Network activeNetwork = cm.getActiveNetwork();
            if (activeNetwork == null) return false;
            NetworkCapabilities caps = cm.getNetworkCapabilities(activeNetwork);
            if (caps == null) return false;
            return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
                && (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)
                    || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET));
        } else {
            @SuppressWarnings("deprecation")
            android.net.NetworkInfo info = cm.getActiveNetworkInfo();
            return info != null && info.isConnected();
        }
    }

    private List<String> getOrderedLiveCandidates() {
        SharedPreferences prefs = getLivePrefs();
        LinkedHashSet<String> set = new LinkedHashSet<>();

        String custom = prefs.getString(KEY_CUSTOM_SERVER_URL, "");
        if (custom != null) {
            String cleaned = custom.trim().replaceAll("/+$", "");
            if ((cleaned.startsWith("http://") || cleaned.startsWith("https://"))
                && !cleaned.contains("ais-pre-")) {
                set.add(cleaned);
            }
        }

        String lastGood = prefs.getString(KEY_LAST_LIVE_URL, "");
        if (lastGood != null) {
            String cleaned = lastGood.trim().replaceAll("/+$", "");
            if ((cleaned.startsWith("http://") || cleaned.startsWith("https://"))
                && !cleaned.contains("ais-pre-")) {
                set.add(cleaned);
            }
        }

        set.add(PRIMARY_LIVE_URL);
        set.add(SECONDARY_LIVE_URL);
        return new ArrayList<>(set);
    }

    private boolean isEndpointHealthy(String baseUrl) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(baseUrl + "/api/ping");
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(1800);
            conn.setReadTimeout(1800);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("Cache-Control", "no-cache");
            conn.setRequestProperty("User-Agent", "NoorAndroidApp/1.5");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_NO_CONTENT || code == HttpURLConnection.HTTP_OK) {
                return true;
            }
        } catch (Exception ignored) {
            // Fall through to /api/health probe
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }

        HttpURLConnection healthConn = null;
        try {
            URL url = new URL(baseUrl + "/api/health");
            healthConn = (HttpURLConnection) url.openConnection();
            healthConn.setRequestMethod("GET");
            healthConn.setConnectTimeout(1800);
            healthConn.setReadTimeout(1800);
            healthConn.setInstanceFollowRedirects(false);
            healthConn.setRequestProperty("Cache-Control", "no-cache");
            healthConn.setRequestProperty("Accept", "application/json");
            healthConn.setRequestProperty("User-Agent", "NoorAndroidApp/1.5");
            int code = healthConn.getResponseCode();
            if (code != HttpURLConnection.HTTP_OK) {
                return false;
            }
            StringBuilder sb = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(healthConn.getInputStream(), StandardCharsets.UTF_8)
            )) {
                String line;
                while ((line = reader.readLine()) != null && sb.length() < 1024) {
                    sb.append(line);
                }
            }
            String body = sb.toString();
            return body.contains("\"ok\":true") || body.contains("\"healthy\"");
        } catch (Exception ignored) {
            return false;
        } finally {
            if (healthConn != null) {
                healthConn.disconnect();
            }
        }
    }

    private void connectToBestSource() {
        if (!hasInternetConnection()) {
            loadOfflineFallback();
            return;
        }
        loadLiveServer(false);
    }

    private void loadLiveServer() {
        loadLiveServer(false);
    }

    private void loadLiveCandidateIntoWebView(final String candidateUrl, final boolean forceFreshHtml) {
        if (isFinishing() || webView == null) return;
        currentLiveBaseUrl = candidateUrl;
        getLivePrefs().edit().putString(KEY_LAST_LIVE_URL, candidateUrl).apply();

        // Preserve HTTP disk cache for hashed JS/CSS/font/image assets (eliminates full re-downloads)
        webView.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);

        cancelStartupTimers();
        mainHandler.postDelayed(liveTimeoutRunnable, LIVE_CONNECT_TIMEOUT_MS);

        if (forceFreshHtml) {
            Map<String, String> refreshHeaders = new HashMap<>();
            refreshHeaders.put("Cache-Control", "no-cache");
            webView.loadUrl(appendDeepLinkQueryIfNeeded(candidateUrl), refreshHeaders);
        } else {
            webView.loadUrl(appendDeepLinkQueryIfNeeded(candidateUrl));
        }
    }

    private void tryNextLiveCandidateOrFallback() {
        cancelStartupTimers();
        if (isFinishing() || webView == null) return;
        if (!hasInternetConnection()) {
            loadOfflineFallback();
            return;
        }
        if (activeLiveCandidates == null || activeLiveCandidates.isEmpty()) {
            activeLiveCandidates = getOrderedLiveCandidates();
            activeLiveCandidateIdx = 0;
        }
        int nextIdx = activeLiveCandidateIdx + 1;
        if (nextIdx < activeLiveCandidates.size()) {
            activeLiveCandidateIdx = nextIdx;
            final String nextUrl = activeLiveCandidates.get(nextIdx);
            isConnectingLive = true;
            loadLiveCandidateIntoWebView(nextUrl, currentLoadForceFresh);
            return;
        }
        loadOfflineFallback();
    }

    private void loadLiveServer(final boolean forceFreshHtml) {
        if (isConnectingLive) return;
        isConnectingLive = true;
        isUsingOfflineFallback = false;
        hasLoadedLiveOnce = false;
        currentLoadForceFresh = forceFreshHtml;
        showLoadingOverlay();

        activeLiveCandidates = getOrderedLiveCandidates();
        activeLiveCandidateIdx = 0;

        if (activeLiveCandidates.isEmpty()) {
            loadOfflineFallback();
            return;
        }

        // Direct-load the primary/last-known-good live server immediately so WebView avoids a
        // double TCP+TLS handshake wait; automatic failover switches to secondary on error/timeout.
        final String primaryUrl = activeLiveCandidates.get(0);
        loadLiveCandidateIntoWebView(primaryUrl, forceFreshHtml);
    }

    private void loadOfflineFallback() {
        cancelStartupTimers();
        isConnectingLive = false;
        isUsingOfflineFallback = true;
        if (webView != null) {
            webView.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
            hideLoadingOverlay();
            webView.loadUrl(appendDeepLinkQueryIfNeeded(OFFLINE_URL));
        } else {
            hideLoadingOverlay();
        }
    }

    private void registerConnectivityMonitor() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null) {
                networkCallback = new ConnectivityManager.NetworkCallback() {
                    @Override
                    public void onAvailable(Network network) {
                        mainHandler.post(() -> {
                            // Auto-upgrade silently if app launched offline and internet returns
                            if (isUsingOfflineFallback && !hasLoadedLiveOnce && !isConnectingLive) {
                                loadLiveServer();
                            }
                        });
                    }
                };
                try {
                    cm.registerDefaultNetworkCallback(networkCallback);
                } catch (Exception ignored) {
                }
            }
        }
    }

    public class CompassBridge {
        @JavascriptInterface
        public float getHeading() {
            return lastCompassHeading;
        }

        @JavascriptInterface
        public boolean hasCompassHardware() {
            if (sensorManager == null) {
                initCompassSensors();
            }
            return rotationVectorSensor != null
                || geomagneticRotationVectorSensor != null
                || (accelerometerSensor != null && magnetometerSensor != null)
                || legacyOrientationSensor != null;
        }

        @JavascriptInterface
        public void setCompassActive(final boolean active) {
            isCompassScreenActive = active;
            mainHandler.post(() -> {
                if (active) {
                    registerCompassSensors();
                    pushLatestCompassHeadingToPage();
                } else {
                    unregisterCompassSensors();
                }
            });
        }

        @JavascriptInterface
        public boolean copyText(final String text) {
            if (text == null || text.isEmpty()) return false;
            try {
                final ClipboardManager cm = clipboardManager != null
                    ? clipboardManager
                    : (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm == null) return false;
                mainHandler.post(() -> {
                    try {
                        cm.setPrimaryClip(ClipData.newPlainText("Noor", text));
                    } catch (Exception ignored) {
                    }
                });
                return true;
            } catch (Exception ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public void recalibrate() {
            mainHandler.post(() -> {
                resetCompassState();
                if (webView != null) {
                    webView.evaluateJavascript("window.__noorNativeHeading=-1;", null);
                }
                unregisterCompassSensors();
                registerCompassSensors();
            });
        }

        @JavascriptInterface
        public String getSensorDiagnostics() {
            boolean hw = hasCompassHardware();
            float magUt = Math.round(lastMagFieldUt * 10f) / 10f;
            return "{\"hasHardware\":" + hw
                + ",\"needsCalibration\":" + lastNeedsCalibration
                + ",\"magFieldUt\":" + magUt
                + ",\"accuracy\":" + Math.min(magAccuracy, rvAccuracy)
                + ",\"source\":\"" + lastCompassSource + "\"}";
        }

        @JavascriptInterface
        public String getLiveServerUrl() {
            return currentLiveBaseUrl;
        }

        @JavascriptInterface
        public boolean isOfflineMode() {
            return isUsingOfflineFallback;
        }

        @JavascriptInterface
        public void setLiveServerUrl(String url) {
            final String clean = url == null ? "" : url.trim().replaceAll("/+$", "");
            getLivePrefs().edit().putString(KEY_CUSTOM_SERVER_URL, clean).apply();
            mainHandler.post(() -> {
                isConnectingLive = false;
                connectToBestSource();
            });
        }

        @JavascriptInterface
        public void reconnectLiveServer() {
            mainHandler.post(() -> {
                isConnectingLive = false;
                if (!hasInternetConnection()) {
                    loadOfflineFallback();
                } else {
                    loadLiveServer(true);
                }
            });
        }

        @JavascriptInterface
        public void openExternalBrowser(String targetUrl) {
            if (targetUrl == null || targetUrl.trim().isEmpty()) return;
            final String trimmed = targetUrl.trim();
            if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
                return;
            }
            mainHandler.post(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(trimmed));
                    startActivity(intent);
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public String saveImageToDevice(String base64Data, String fileName, String mimeType) {
            if (base64Data == null || base64Data.trim().isEmpty()) {
                return "ERR:EMPTY";
            }
            try {
                String cleanBase64 = base64Data.trim();
                int commaIdx = cleanBase64.indexOf(',');
                if (cleanBase64.startsWith("data:") && commaIdx > 0) {
                    cleanBase64 = cleanBase64.substring(commaIdx + 1);
                }
                byte[] imageBytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                if (imageBytes == null || imageBytes.length < 512 || imageBytes.length > 20 * 1024 * 1024) {
                    return "ERR:SIZE";
                }

                String safeMime = "image/jpeg";
                if ("image/png".equalsIgnoreCase(mimeType)) {
                    safeMime = "image/png";
                } else if ("image/webp".equalsIgnoreCase(mimeType)) {
                    safeMime = "image/webp";
                }

                String rawName = (fileName == null || fileName.trim().isEmpty())
                    ? "noor-islamic-wallpaper.jpg"
                    : fileName.trim();
                String safeName = rawName.replaceAll("[^a-zA-Z0-9._-]", "_");
                if (!safeName.contains(".")) {
                    safeName = safeName + ("image/png".equals(safeMime) ? ".png" : "image/webp".equals(safeMime) ? ".webp" : ".jpg");
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    long nowSec = System.currentTimeMillis() / 1000L;
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Images.Media.MIME_TYPE, safeMime);
                    values.put(MediaStore.Images.Media.DATE_ADDED, nowSec);
                    values.put(MediaStore.Images.Media.DATE_MODIFIED, nowSec);
                    values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Noor Wallpapers");
                    values.put(MediaStore.Images.Media.IS_PENDING, 1);

                    ContentResolver resolver = getContentResolver();
                    Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
                    Uri itemUri = resolver.insert(collection, values);
                    if (itemUri == null) {
                        return "ERR:MEDIASTORE";
                    }
                    try (OutputStream out = resolver.openOutputStream(itemUri)) {
                        if (out == null) {
                            return "ERR:STREAM";
                        }
                        out.write(imageBytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Images.Media.IS_PENDING, 0);
                    resolver.update(itemUri, values, null, null);
                } else {
                    File publicDir = new File(
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES),
                        "Noor Wallpapers"
                    );
                    File outFile = null;
                    try {
                        if (publicDir.exists() || publicDir.mkdirs()) {
                            File candidate = new File(publicDir, safeName);
                            try (FileOutputStream fos = new FileOutputStream(candidate)) {
                                fos.write(imageBytes);
                                fos.flush();
                            }
                            outFile = candidate;
                        }
                    } catch (Exception ignored) {
                        outFile = null;
                    }
                    if (outFile == null) {
                        File appDir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
                        if (appDir == null) {
                            return "ERR:DIR";
                        }
                        if (!appDir.exists()) {
                            appDir.mkdirs();
                        }
                        outFile = new File(appDir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) {
                            fos.write(imageBytes);
                            fos.flush();
                        }
                    }
                    MediaScannerConnection.scanFile(
                        MainActivity.this,
                        new String[]{outFile.getAbsolutePath()},
                        new String[]{safeMime},
                        null
                    );
                }

                mainHandler.post(() -> Toast.makeText(
                    MainActivity.this,
                    "Saved to Pictures/Noor Wallpapers",
                    Toast.LENGTH_SHORT
                ).show());
                return "OK";
            } catch (Exception e) {
                return "ERR:" + e.getClass().getSimpleName();
            }
        }

        @JavascriptInterface
        public String saveFileToDownloads(String base64Data, String fileName, String mimeType) {
            if (base64Data == null || base64Data.trim().isEmpty()) {
                return "ERR:EMPTY";
            }
            try {
                String cleanBase64 = base64Data.trim();
                int commaIdx = cleanBase64.indexOf(',');
                if (cleanBase64.startsWith("data:") && commaIdx > 0) {
                    cleanBase64 = cleanBase64.substring(commaIdx + 1);
                }
                byte[] fileBytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                if (fileBytes == null || fileBytes.length == 0 || fileBytes.length > 30 * 1024 * 1024) {
                    return "ERR:SIZE";
                }
                String safeMime = (mimeType == null || mimeType.trim().isEmpty())
                    ? "application/octet-stream"
                    : mimeType.trim();
                String rawName = (fileName == null || fileName.trim().isEmpty())
                    ? "noor-download"
                    : fileName.trim();
                String safeName = rawName.replaceAll("[^a-zA-Z0-9._-]", "_");

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Noor");
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    ContentResolver resolver = getContentResolver();
                    Uri itemUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (itemUri == null) {
                        return "ERR:MEDIASTORE";
                    }
                    try (OutputStream out = resolver.openOutputStream(itemUri)) {
                        if (out == null) {
                            return "ERR:STREAM";
                        }
                        out.write(fileBytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(itemUri, values, null, null);
                } else {
                    File publicDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    File outFile = null;
                    try {
                        if (publicDir != null && (publicDir.exists() || publicDir.mkdirs())) {
                            File candidate = new File(publicDir, safeName);
                            try (FileOutputStream fos = new FileOutputStream(candidate)) {
                                fos.write(fileBytes);
                                fos.flush();
                            }
                            outFile = candidate;
                        }
                    } catch (Exception ignored) {
                        outFile = null;
                    }
                    if (outFile == null) {
                        File appDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                        if (appDir == null) return "ERR:DIR";
                        if (!appDir.exists()) appDir.mkdirs();
                        outFile = new File(appDir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) {
                            fos.write(fileBytes);
                            fos.flush();
                        }
                    }
                    MediaScannerConnection.scanFile(
                        MainActivity.this,
                        new String[]{outFile.getAbsolutePath()},
                        new String[]{safeMime},
                        null
                    );
                }

                mainHandler.post(() -> Toast.makeText(
                    MainActivity.this,
                    "Saved to Downloads/Noor",
                    Toast.LENGTH_SHORT
                ).show());
                return "OK";
            } catch (Exception e) {
                return "ERR:" + e.getClass().getSimpleName();
            }
        }

        @JavascriptInterface
        public void shareContent(String title, String text, String url) {
            mainHandler.post(() -> {
                try {
                    StringBuilder sb = new StringBuilder();
                    if (text != null && !text.trim().isEmpty()) {
                        sb.append(text.trim());
                    }
                    if (url != null && !url.trim().isEmpty()) {
                        if (sb.length() > 0) sb.append("\n");
                        sb.append(url.trim());
                    }
                    if (sb.length() == 0) return;
                    Intent sendIntent = new Intent(Intent.ACTION_SEND);
                    sendIntent.setType("text/plain");
                    if (title != null && !title.trim().isEmpty()) {
                        sendIntent.putExtra(Intent.EXTRA_SUBJECT, title.trim());
                    }
                    sendIntent.putExtra(Intent.EXTRA_TEXT, sb.toString());
                    startActivity(Intent.createChooser(sendIntent, title != null && !title.trim().isEmpty() ? title.trim() : "Share"));
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void syncWidgetData(final String jsonPayload) {
            if (jsonPayload == null || jsonPayload.trim().isEmpty()) return;
            bgExecutor.execute(() -> {
                try {
                    JSONObject obj = new JSONObject(jsonPayload);
                    double lat = obj.optDouble("lat", Double.NaN);
                    double lon = obj.optDouble("lon", Double.NaN);
                    String city = obj.optString("city", "");
                    String country = obj.optString("country", "");
                    String source = obj.optString("source", "gps");
                    String tz = obj.optString("timezone", "");
                    double offsetHrs = obj.has("utcOffsetSeconds") && !obj.isNull("utcOffsetSeconds")
                        ? (obj.optDouble("utcOffsetSeconds", Double.NaN) / 3600.0)
                        : Double.NaN;
                    if (!Double.isNaN(lat) && !Double.isNaN(lon)) {
                        NoorWidgetProvider.saveLocation(MainActivity.this, lat, lon, city, source);
                        NoorNotificationStore.updateLocation(
                            MainActivity.this,
                            lat,
                            lon,
                            city,
                            country,
                            tz,
                            offsetHrs,
                            source
                        );
                    }
                    NoorWidgetProvider.saveCountry(MainActivity.this, country);
                    NoorWidgetProvider.updateAllWidgets(MainActivity.this);
                    scheduleAllNotificationsDebounced(1200L);
                } catch (Exception ignored) {
                }
            });
        }

        private boolean isBetterNativeLocation(Location candidate, Location currentBest) {
            if (candidate == null) return false;
            if (currentBest == null) return true;

            long timeDelta = candidate.getTime() - currentBest.getTime();
            boolean isSignificantlyNewer = timeDelta > 120_000L;
            boolean isSignificantlyOlder = timeDelta < -120_000L;
            boolean isNewer = timeDelta > 0L;

            if (isSignificantlyNewer) return true;
            if (isSignificantlyOlder) return false;

            float candAcc = candidate.hasAccuracy() ? candidate.getAccuracy() : 5000f;
            float bestAcc = currentBest.hasAccuracy() ? currentBest.getAccuracy() : 5000f;
            float accDelta = candAcc - bestAcc;

            if (accDelta < -5f) return true;
            if (isNewer && accDelta <= 25f) return true;
            if (isNewer && accDelta < 150f && candAcc <= 60f) return true;
            return false;
        }

        @JavascriptInterface
        @SuppressLint("MissingPermission")
        public String getNativeLocation() {
            if (!hasLocationPermission()) return "";
            try {
                LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
                if (lm == null) return "";
                List<String> providers = new ArrayList<>();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    providers.add(LocationManager.FUSED_PROVIDER);
                }
                providers.add(LocationManager.GPS_PROVIDER);
                providers.add(LocationManager.NETWORK_PROVIDER);
                providers.add(LocationManager.PASSIVE_PROVIDER);

                Location best = null;
                Location cachedFresh = lastFreshNativeLocation;
                if (cachedFresh != null && (System.currentTimeMillis() - cachedFresh.getTime()) < 300_000L) {
                    best = cachedFresh;
                }
                for (String p : providers) {
                    try {
                        if (!lm.isProviderEnabled(p)) continue;
                        Location loc = lm.getLastKnownLocation(p);
                        if (isBetterNativeLocation(loc, best)) {
                            best = loc;
                        }
                    } catch (Exception ignored) {
                    }
                }
                if (best == null) return "";
                JSONObject obj = new JSONObject();
                obj.put("latitude", best.getLatitude());
                obj.put("longitude", best.getLongitude());
                obj.put("accuracy", best.getAccuracy());
                obj.put("provider", best.getProvider() != null ? best.getProvider() : "native");
                obj.put("ageMs", Math.max(0L, System.currentTimeMillis() - best.getTime()));
                return obj.toString();
            } catch (Exception ignored) {
                return "";
            }
        }

        @JavascriptInterface
        @SuppressLint("MissingPermission")
        public boolean requestFreshNativeLocation() {
            if (!hasLocationPermission()) return false;
            try {
                LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
                if (lm == null) return false;
                String chosenProvider = null;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && lm.isProviderEnabled(LocationManager.FUSED_PROVIDER)) {
                    chosenProvider = LocationManager.FUSED_PROVIDER;
                } else if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                    chosenProvider = LocationManager.GPS_PROVIDER;
                } else if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                    chosenProvider = LocationManager.NETWORK_PROVIDER;
                }
                if (chosenProvider == null) return false;
                final String providerToUse = chosenProvider;
                runOnUiThread(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            CancellationSignal signal = new CancellationSignal();
                            new Handler(Looper.getMainLooper()).postDelayed(signal::cancel, 7500L);
                            lm.getCurrentLocation(
                                providerToUse,
                                signal,
                                getMainExecutor(),
                                (Location loc) -> {
                                    if (loc != null && isBetterNativeLocation(loc, lastFreshNativeLocation)) {
                                        lastFreshNativeLocation = loc;
                                    }
                                }
                            );
                        } else {
                            LocationListener singleListener = new LocationListener() {
                                @Override
                                public void onLocationChanged(Location loc) {
                                    if (loc != null && isBetterNativeLocation(loc, lastFreshNativeLocation)) {
                                        lastFreshNativeLocation = loc;
                                    }
                                    try {
                                        lm.removeUpdates(this);
                                    } catch (Exception ignored) {
                                    }
                                }

                                @Override
                                public void onStatusChanged(String provider, int status, Bundle extras) {}

                                @Override
                                public void onProviderEnabled(String provider) {}

                                @Override
                                public void onProviderDisabled(String provider) {}
                            };
                            lm.requestSingleUpdate(providerToUse, singleListener, Looper.getMainLooper());
                            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                                try {
                                    lm.removeUpdates(singleListener);
                                } catch (Exception ignored) {
                                }
                            }, 7500L);
                        }
                    } catch (Exception ignored) {
                    }
                });
                return true;
            } catch (Exception ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean isWidgetPinSupported() {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
                return false;
            }
            try {
                AppWidgetManager manager = AppWidgetManager.getInstance(MainActivity.this);
                return manager != null && manager.isRequestPinAppWidgetSupported();
            } catch (Exception ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean requestPinWidget() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                try {
                    java.util.concurrent.FutureTask<Boolean> task = new java.util.concurrent.FutureTask<>(() -> {
                        try {
                            AppWidgetManager manager = AppWidgetManager.getInstance(MainActivity.this);
                            if (manager != null && manager.isRequestPinAppWidgetSupported()) {
                                ComponentName widgetProvider = new ComponentName(MainActivity.this, NoorWidgetProvider.class);
                                Intent callbackIntent = new Intent(MainActivity.this, NoorWidgetProvider.class);
                                callbackIntent.setAction(NoorWidgetProvider.ACTION_WIDGET_TICK);
                                int flags = PendingIntent.FLAG_UPDATE_CURRENT;
                                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                                    flags |= PendingIntent.FLAG_MUTABLE;
                                } else {
                                    flags |= PendingIntent.FLAG_IMMUTABLE;
                                }
                                PendingIntent successCallback = PendingIntent.getBroadcast(
                                    MainActivity.this,
                                    202,
                                    callbackIntent,
                                    flags
                                );
                                Bundle extras = new Bundle();
                                extras.putParcelable(
                                    AppWidgetManager.EXTRA_APPWIDGET_PREVIEW,
                                    NoorWidgetProvider.buildRemoteViews(MainActivity.this)
                                );
                                return manager.requestPinAppWidget(widgetProvider, extras, successCallback);
                            }
                        } catch (Exception ignored) {
                        }
                        return false;
                    });
                    if (Looper.myLooper() == Looper.getMainLooper()) {
                        task.run();
                    } else {
                        mainHandler.post(task);
                    }
                    if (Boolean.TRUE.equals(task.get(2000L, TimeUnit.MILLISECONDS))) {
                        return true;
                    }
                } catch (Exception ignored) {
                }
            }
            mainHandler.post(() -> Toast.makeText(
                MainActivity.this,
                "Long-press your Home Screen → Widgets → Noor to add the widget",
                Toast.LENGTH_LONG
            ).show());
            return false;
        }

        @JavascriptInterface
        public boolean speakArabic(String text) {
            if (text == null || text.trim().isEmpty()) {
                return false;
            }
            final String clean = text.trim();
            if (arabicTts == null || !isArabicTtsReady) {
                pendingTtsUtterance = clean;
                ensureArabicTtsInitialized();
                return true;
            }
            return speakArabicInternal(clean);
        }

        @JavascriptInterface
        public void stopArabicSpeech() {
            pendingTtsUtterance = null;
            if (arabicTts != null) {
                try {
                    arabicTts.stop();
                } catch (Exception ignored) {
                }
            }
        }

        @JavascriptInterface
        public String getNotificationSettingsJson() {
            return NoorNotificationStore.loadSettings(MainActivity.this).toString();
        }

        @JavascriptInterface
        public String saveNotificationSettingsJson(final String jsonPayload) {
            bgExecutor.execute(() -> {
                try {
                    NoorNotificationStore.saveSettingsJson(MainActivity.this, jsonPayload);
                    scheduleAllNotificationsDebounced(900L);
                } catch (Exception ignored) {
                }
            });
            return jsonPayload != null ? jsonPayload : "{}";
        }

        @JavascriptInterface
        public void rescheduleAllNotifications() {
            scheduleAllNotificationsDebounced(400L);
        }

        @JavascriptInterface
        public String getScheduledNotificationsSummary() {
            return NoorNotificationScheduler.getScheduledSummaryJson(MainActivity.this).toString();
        }

        @JavascriptInterface
        public String getNotificationPermissionStatus() {
            JSONObject status = new JSONObject();
            try {
                boolean postGranted = true;
                if (Build.VERSION.SDK_INT >= 33) {
                    postGranted = checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                        == PackageManager.PERMISSION_GRANTED;
                }
                boolean notifEnabled = true;
                try {
                    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                    if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                        notifEnabled = nm.areNotificationsEnabled();
                    }
                } catch (Exception ignored) {
                }
                boolean exactAllowed = NoorNotificationScheduler.canScheduleExactAlarms(MainActivity.this);
                boolean batteryIgnored = false;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    try {
                        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                        if (pm != null) {
                            batteryIgnored = pm.isIgnoringBatteryOptimizations(getPackageName());
                        }
                    } catch (Exception ignored) {
                    }
                }
                status.put("postNotificationsGranted", postGranted);
                status.put("notificationsEnabled", notifEnabled);
                status.put("canScheduleExactAlarms", exactAllowed);
                status.put("batteryOptimizationIgnored", batteryIgnored);
                status.put("androidSdk", Build.VERSION.SDK_INT);
            } catch (Exception ignored) {
            }
            return status.toString();
        }

        @JavascriptInterface
        public boolean requestNotificationPermission() {
            if (Build.VERSION.SDK_INT >= 33) {
                boolean granted = checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                    == PackageManager.PERMISSION_GRANTED;
                if (!granted) {
                    mainHandler.post(() -> {
                        try {
                            requestPermissions(
                                new String[]{"android.permission.POST_NOTIFICATIONS"},
                                REQ_POST_NOTIFICATIONS
                            );
                        } catch (Exception ignored) {
                            openAppNotificationSettings();
                        }
                    });
                    return false;
                }
                return true;
            }
            openAppNotificationSettings();
            return true;
        }

        @JavascriptInterface
        public void requestExactAlarmPermission() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                mainHandler.post(() -> {
                    try {
                        Intent intent = new Intent(
                            Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                            Uri.parse("package:" + getPackageName())
                        );
                        startActivity(intent);
                    } catch (Exception ignored) {
                        openAppNotificationSettings();
                    }
                });
            }
        }

        @JavascriptInterface
        public void openAppNotificationSettings() {
            mainHandler.post(() -> {
                try {
                    Intent intent;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    } else {
                        intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
                            .setData(Uri.parse("package:" + getPackageName()));
                    }
                    startActivity(intent);
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void openBatteryOptimizationSettings() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                mainHandler.post(() -> {
                    try {
                        Intent intent = new Intent(
                            Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                            Uri.parse("package:" + getPackageName())
                        );
                        startActivity(intent);
                    } catch (Exception ignored) {
                        try {
                            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
                        } catch (Exception ignored2) {
                        }
                    }
                });
            }
        }

        @JavascriptInterface
        public void sendTestNotification(String slotType, int delaySeconds) {
            final int safeDelay = Math.max(0, Math.min(300, delaySeconds));
            final String safeSlot = slotType == null ? "fajr" : slotType;
            bgExecutor.execute(() -> NoorNotificationScheduler.scheduleTestNotification(MainActivity.this, safeSlot, safeDelay));
        }

        @JavascriptInterface
        public boolean previewAdhanSound(String trackId, String soundMode) {
            final String safeTrack = ("short_adhan".equals(soundMode))
                ? "adhan_short"
                : ("chime".equals(soundMode) ? "quran_chime" : trackId);
            mainHandler.post(() -> playNativePreview(NoorAdhanService.resolveRawAudioResId(safeTrack)));
            return true;
        }

        @JavascriptInterface
        public void stopAdhanPreview() {
            mainHandler.post(() -> {
                releasePreviewPlayer();
                try {
                    Intent stopSvc = new Intent(MainActivity.this, NoorAdhanService.class);
                    stopSvc.setAction(NoorAdhanService.ACTION_STOP_ADHAN);
                    startService(stopSvc);
                } catch (Exception ignored) {
                }
            });
        }
    }

    private void attachDownloadHandler(final WebView targetView) {
        targetView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                if (url == null || url.trim().isEmpty()) return;
                String guessedName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                final String safeName = (guessedName == null || guessedName.trim().isEmpty())
                    ? "noor-download"
                    : guessedName.replaceAll("[^a-zA-Z0-9._-]", "_");
                final String safeMime = (mimetype == null || mimetype.trim().isEmpty()) ? "image/jpeg" : mimetype.trim();

                if (url.startsWith("data:")) {
                    bgExecutor.execute(() -> {
                        CompassBridge bridge = new CompassBridge();
                        if (safeMime.toLowerCase().startsWith("image/") || url.startsWith("data:image/")) {
                            bridge.saveImageToDevice(url, safeName, safeMime);
                        } else {
                            bridge.saveFileToDownloads(url, safeName, safeMime);
                        }
                    });
                    return;
                }

                if (url.startsWith("blob:")) {
                    final String js = "(function(){try{"
                        + "fetch(" + JSONObject.quote(url) + ").then(function(r){return r.blob();}).then(function(b){"
                        + "var rd=new FileReader();rd.onloadend=function(){"
                        + "var d=rd.result;if(!d||!window.NoorCompass)return;"
                        + "var m=(b.type||" + JSONObject.quote(safeMime) + ").toLowerCase();"
                        + "if(m.indexOf('image/')===0){window.NoorCompass.saveImageToDevice(d," + JSONObject.quote(safeName) + ",m);}"
                        + "else if(window.NoorCompass.saveFileToDownloads){window.NoorCompass.saveFileToDownloads(d," + JSONObject.quote(safeName) + ",m);}"
                        + "};rd.readAsDataURL(b);}).catch(function(){});}catch(e){}})();";
                    mainHandler.post(() -> targetView.evaluateJavascript(js, null));
                    return;
                }

                if (!url.startsWith("https://") && !url.startsWith("http://")) {
                    return;
                }

                try {
                    DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                    if (dm == null) return;
                    DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                    String cookie = CookieManager.getInstance().getCookie(url);
                    if (cookie != null && !cookie.isEmpty()) {
                        req.addRequestHeader("Cookie", cookie);
                    }
                    if (userAgent != null && !userAgent.isEmpty()) {
                        req.addRequestHeader("User-Agent", userAgent);
                    }
                    if (mimetype != null && !mimetype.trim().isEmpty()) {
                        req.setMimeType(mimetype);
                    }
                    req.setTitle(safeName);
                    req.setDescription("Downloading from Noor...");
                    req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, safeName);
                    dm.enqueue(req);
                    mainHandler.post(() -> Toast.makeText(
                        MainActivity.this,
                        "Downloading to Downloads...",
                        Toast.LENGTH_SHORT
                    ).show());
                } catch (Exception ignored) {
                    mainHandler.post(() -> {
                        try {
                            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                        } catch (Exception ignored2) {
                        }
                    });
                }
            }
        });
    }

    private void pushLatestCompassHeadingToPage() {
        if (!isCompassScreenActive) return;
        float current = lastCompassHeading;
        if (webView == null || current < 0f || Float.isNaN(current) || Float.isInfinite(current)) {
            return;
        }
        float magUt = Math.round(lastMagFieldUt * 10f) / 10f;
        final String js = "window.__noorNativeHeading=" + current
            + ";window.dispatchEvent(new CustomEvent('noorNativeCompass',{detail:{heading:" + current
            + ",needsCalibration:" + lastNeedsCalibration
            + ",magFieldUt:" + magUt
            + ",accuracy:" + Math.min(magAccuracy, rvAccuracy)
            + ",source:'" + lastCompassSource + "'}}));";
        webView.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void initCompassSensors() {
        try {
            sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
            if (sensorManager != null) {
                rotationVectorSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    geomagneticRotationVectorSensor = sensorManager.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
                }
                accelerometerSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
                magnetometerSensor = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
                legacyOrientationSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ORIENTATION);
            }
        } catch (Exception ignored) {
        }
    }

    private void resetCompassState() {
        lastCompassHeading = -1f;
        lastCompassDispatchMs = 0L;
        lastCompassSource = "none";
        lastNeedsCalibration = false;
        rvHeading = -1f;
        lastRvTimeMs = 0L;
        geoHeading = -1f;
        lastGeoTimeMs = 0L;
        amHeading = -1f;
        lastAmTimeMs = 0L;
        lastMagFieldUt = -1f;
        legacyHeading = -1f;
        lastLegacyTimeMs = 0L;
        hasAccelData = false;
        hasMagnetData = false;
    }

    private synchronized Handler ensureCompassSensorHandler() {
        if (compassSensorThread == null || !compassSensorThread.isAlive()) {
            compassSensorThread = new HandlerThread("NoorCompassSensor", android.os.Process.THREAD_PRIORITY_BACKGROUND);
            compassSensorThread.start();
            compassSensorHandler = new Handler(compassSensorThread.getLooper());
        }
        return compassSensorHandler;
    }

    private void registerCompassSensors() {
        if (sensorManager == null) {
            initCompassSensors();
        }
        if (sensorManager == null) return;
        cachedDisplayRotation = getDisplayRotationSafe();
        Handler sensorHandler = ensureCompassSensorHandler();
        try {
            boolean hasModernSensor = false;
            if (accelerometerSensor != null && magnetometerSensor != null) {
                sensorManager.registerListener(this, accelerometerSensor, SensorManager.SENSOR_DELAY_UI, sensorHandler);
                sensorManager.registerListener(this, magnetometerSensor, SensorManager.SENSOR_DELAY_UI, sensorHandler);
                hasModernSensor = true;
            }
            if (rotationVectorSensor != null) {
                sensorManager.registerListener(this, rotationVectorSensor, SensorManager.SENSOR_DELAY_UI, sensorHandler);
                hasModernSensor = true;
            } else if (geomagneticRotationVectorSensor != null) {
                sensorManager.registerListener(this, geomagneticRotationVectorSensor, SensorManager.SENSOR_DELAY_UI, sensorHandler);
                hasModernSensor = true;
            }
            if (!hasModernSensor && legacyOrientationSensor != null) {
                sensorManager.registerListener(this, legacyOrientationSensor, SensorManager.SENSOR_DELAY_UI, sensorHandler);
            }
        } catch (Exception ignored) {
        }
    }

    private void unregisterCompassSensors() {
        hasAccelData = false;
        hasMagnetData = false;
        compassJsDispatchPending.set(false);
        if (sensorManager != null) {
            try {
                sensorManager.unregisterListener(this);
            } catch (Exception ignored) {
            }
        }
    }

    @SuppressWarnings("deprecation")
    private int getDisplayRotationSafe() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                android.view.Display display = getDisplay();
                if (display != null) {
                    return display.getRotation();
                }
            }
            WindowManager wm = (WindowManager) getSystemService(Context.WINDOW_SERVICE);
            if (wm != null && wm.getDefaultDisplay() != null) {
                return wm.getDefaultDisplay().getRotation();
            }
        } catch (Exception ignored) {
        }
        return Surface.ROTATION_0;
    }

    private float computeMatrixAzimuth(float[] rawMatrix) {
        float[] matrixToUse = rawMatrix;
        int rot = cachedDisplayRotation;
        if (rot == Surface.ROTATION_90
            && SensorManager.remapCoordinateSystem(rawMatrix, SensorManager.AXIS_Y, SensorManager.AXIS_MINUS_X, displayRemappedMatrix)) {
            matrixToUse = displayRemappedMatrix;
        } else if (rot == Surface.ROTATION_180
            && SensorManager.remapCoordinateSystem(rawMatrix, SensorManager.AXIS_MINUS_X, SensorManager.AXIS_MINUS_Y, displayRemappedMatrix)) {
            matrixToUse = displayRemappedMatrix;
        } else if (rot == Surface.ROTATION_270
            && SensorManager.remapCoordinateSystem(rawMatrix, SensorManager.AXIS_MINUS_Y, SensorManager.AXIS_X, displayRemappedMatrix)) {
            matrixToUse = displayRemappedMatrix;
        }

        // Only remap upright when held almost vertical (>72 deg); AXIS_MINUS_Z points the phone's back camera forward
        if (Math.abs(matrixToUse[7]) > 0.95f
            && SensorManager.remapCoordinateSystem(matrixToUse, SensorManager.AXIS_X, SensorManager.AXIS_MINUS_Z, uprightRemappedMatrix)) {
            matrixToUse = uprightRemappedMatrix;
        }

        SensorManager.getOrientation(matrixToUse, orientationAngles);
        return (float) ((Math.toDegrees(orientationAngles[0]) + 360.0) % 360.0);
    }

    private static float angularDiffDeg(float a, float b) {
        float diff = Math.abs(a - b);
        return diff > 180f ? 360f - diff : diff;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onSensorChanged(SensorEvent event) {
        if (!isCompassScreenActive || event == null || webView == null) return;
        int type = event.sensor.getType();
        long now = android.os.SystemClock.elapsedRealtime();

        if (type == Sensor.TYPE_ORIENTATION) {
            if (event.values != null && event.values.length > 0) {
                float deg = (event.values[0] % 360f + 360f) % 360f;
                if (!Float.isNaN(deg) && !Float.isInfinite(deg)) {
                    legacyHeading = deg;
                    lastLegacyTimeMs = now;
                }
            }
        } else if (type == Sensor.TYPE_ROTATION_VECTOR && event.values != null && event.values.length >= 3) {
            try {
                if (event.values.length > 4) {
                    float[] trunc = new float[4];
                    System.arraycopy(event.values, 0, trunc, 0, 4);
                    SensorManager.getRotationMatrixFromVector(rotationMatrix, trunc);
                } else {
                    SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
                }
                float deg = computeMatrixAzimuth(rotationMatrix);
                if (!Float.isNaN(deg) && !Float.isInfinite(deg)) {
                    rvHeading = deg;
                    rvAccuracy = event.accuracy;
                    lastRvTimeMs = now;
                }
            } catch (Exception ignored) {
            }
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT
            && type == Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR
            && event.values != null && event.values.length >= 3) {
            try {
                if (event.values.length > 4) {
                    float[] trunc = new float[4];
                    System.arraycopy(event.values, 0, trunc, 0, 4);
                    SensorManager.getRotationMatrixFromVector(rotationMatrix, trunc);
                } else {
                    SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
                }
                float deg = computeMatrixAzimuth(rotationMatrix);
                if (!Float.isNaN(deg) && !Float.isInfinite(deg)) {
                    geoHeading = deg;
                    geoAccuracy = event.accuracy;
                    lastGeoTimeMs = now;
                }
            } catch (Exception ignored) {
            }
        } else if (type == Sensor.TYPE_ACCELEROMETER && event.values != null && event.values.length >= 3) {
            if (!hasAccelData) {
                System.arraycopy(event.values, 0, lastAccel, 0, 3);
                hasAccelData = true;
            } else {
                for (int i = 0; i < 3; i++) {
                    lastAccel[i] = lastAccel[i] + SENSOR_LOWPASS_ALPHA * (event.values[i] - lastAccel[i]);
                }
            }
            if (hasMagnetData && SensorManager.getRotationMatrix(rotationMatrix, null, lastAccel, lastMagnet)) {
                float deg = computeMatrixAzimuth(rotationMatrix);
                if (!Float.isNaN(deg) && !Float.isInfinite(deg)) {
                    amHeading = deg;
                    lastAmTimeMs = now;
                }
            }
        } else if (type == Sensor.TYPE_MAGNETIC_FIELD && event.values != null && event.values.length >= 3) {
            float rawFieldUt = (float) Math.sqrt(
                event.values[0] * event.values[0]
                    + event.values[1] * event.values[1]
                    + event.values[2] * event.values[2]
            );
            if (!Float.isNaN(rawFieldUt) && !Float.isInfinite(rawFieldUt)) {
                lastMagFieldUt = rawFieldUt;
            }
            magAccuracy = event.accuracy;
            if (!hasMagnetData) {
                System.arraycopy(event.values, 0, lastMagnet, 0, 3);
                hasMagnetData = true;
            } else {
                for (int i = 0; i < 3; i++) {
                    lastMagnet[i] = lastMagnet[i] + SENSOR_LOWPASS_ALPHA * (event.values[i] - lastMagnet[i]);
                }
            }
            if (hasAccelData && SensorManager.getRotationMatrix(rotationMatrix, null, lastAccel, lastMagnet)) {
                float deg = computeMatrixAzimuth(rotationMatrix);
                if (!Float.isNaN(deg) && !Float.isInfinite(deg)) {
                    amHeading = deg;
                    lastAmTimeMs = now;
                }
            }
        }

        // Choose most trustworthy active heading:
        // Use RotationVector ONLY when fresh, calibrated, AND consistent with raw physical Accel+Mag.
        // Otherwise immediately prefer physical Accel+Mag -> GeomagneticRV -> RotationVector -> Legacy.
        float azimuthDeg = -1f;
        String activeSource = "fused";
        boolean hasFreshAm = amHeading >= 0f && (now - lastAmTimeMs) < 2000L;
        boolean hasFreshRv = rvHeading >= 0f && (now - lastRvTimeMs) < 1500L;
        boolean hasFreshGeo = geoHeading >= 0f && (now - lastGeoTimeMs) < 2000L;

        if (hasFreshAm) {
            if (hasFreshRv
                && rvAccuracy >= SensorManager.SENSOR_STATUS_ACCURACY_LOW
                && angularDiffDeg(rvHeading, amHeading) <= 28f) {
                azimuthDeg = rvHeading;
                activeSource = "fused";
            } else {
                azimuthDeg = amHeading;
                activeSource = "magnetometer";
            }
        } else if (hasFreshGeo) {
            azimuthDeg = geoHeading;
            activeSource = "geomagnetic";
        } else if (hasFreshRv) {
            azimuthDeg = rvHeading;
            activeSource = "fused";
        } else if (legacyHeading >= 0f && (now - lastLegacyTimeMs) < 2500L) {
            azimuthDeg = legacyHeading;
            activeSource = "legacy";
        }

        if (azimuthDeg < 0f || Float.isNaN(azimuthDeg) || Float.isInfinite(azimuthDeg)) return;

        boolean abnormalMagField = hasMagnetData && lastMagFieldUt > 0f && (lastMagFieldUt < 15f || lastMagFieldUt > 95f);
        boolean unreliableAccuracy = (hasMagnetData && magAccuracy == SensorManager.SENSOR_STATUS_UNRELIABLE)
            || (hasFreshRv && rvAccuracy == SensorManager.SENSOR_STATUS_UNRELIABLE)
            || (hasFreshGeo && geoAccuracy == SensorManager.SENSOR_STATUS_UNRELIABLE)
            || (hasMagnetData && magAccuracy == SensorManager.SENSOR_STATUS_ACCURACY_LOW && (lastMagFieldUt < 20f || lastMagFieldUt > 85f));
        boolean needsCalibration = abnormalMagField || unreliableAccuracy;

        long elapsed = now - lastCompassDispatchMs;
        if (elapsed < 50L && lastCompassHeading >= 0f) return;

        boolean isFirstReading = lastCompassHeading < 0f;
        boolean statusChanged = needsCalibration != lastNeedsCalibration;
        boolean isHeartbeat = elapsed >= 600L;
        if (!isFirstReading && !statusChanged && !isHeartbeat && angularDiffDeg(azimuthDeg, lastCompassHeading) < 0.5f) {
            return;
        }
        lastCompassHeading = azimuthDeg;
        lastCompassSource = activeSource;
        lastNeedsCalibration = needsCalibration;
        lastCompassDispatchMs = now;

        if (!compassJsDispatchPending.compareAndSet(false, true)) {
            return;
        }

        float magUtRounded = Math.round(lastMagFieldUt * 10f) / 10f;
        final String js = "window.__noorNativeHeading=" + azimuthDeg
            + ";window.dispatchEvent(new CustomEvent('noorNativeCompass',{detail:{heading:" + azimuthDeg
            + ",needsCalibration:" + needsCalibration
            + ",magFieldUt:" + magUtRounded
            + ",accuracy:" + Math.min(magAccuracy, rvAccuracy)
            + ",source:'" + activeSource + "'}}));";
        final WebView targetView = webView;
        if (targetView != null) {
            targetView.post(() -> {
                compassJsDispatchPending.set(false);
                if (webView != null && isCompassScreenActive) {
                    webView.evaluateJavascript(js, null);
                }
            });
        } else {
            compassJsDispatchPending.set(false);
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        if (sensor == null) return;
        int type = sensor.getType();
        if (type == Sensor.TYPE_ROTATION_VECTOR) {
            rvAccuracy = accuracy;
        } else if (type == Sensor.TYPE_MAGNETIC_FIELD) {
            magAccuracy = accuracy;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT
            && type == Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR) {
            geoAccuracy = accuracy;
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        cachedDisplayRotation = getDisplayRotationSafe();
    }

    @Override
    protected void onResume() {
        super.onResume();
        cachedDisplayRotation = getDisplayRotationSafe();
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
        }
        if (isCompassScreenActive) {
            registerCompassSensors();
        }
        final long nowMs = System.currentTimeMillis();
        if (nowMs - lastResumeBackgroundSyncMs >= RESUME_SYNC_MIN_INTERVAL_MS) {
            lastResumeBackgroundSyncMs = nowMs;
            mainHandler.postDelayed(() -> {
                if (!isFinishing()) {
                    bgExecutor.execute(() -> NoorWidgetProvider.updateAllWidgets(MainActivity.this));
                    scheduleAllNotificationsDebounced(1200L);
                }
            }, 1600L);
        }
        mainHandler.postDelayed(() -> {
            if (!isFinishing()) {
                pushNotificationPermissionStatusToPage();
            }
        }, 600L);
        if (isUsingOfflineFallback && !isConnectingLive && hasInternetConnection()) {
            loadLiveServer(false);
        }
    }

    @Override
    protected void onPause() {
        unregisterCompassSensors();
        releasePreviewPlayer();
        if (webView != null) {
            webView.onPause();
            if (activePopupCount <= 0) {
                webView.pauseTimers();
            }
        }
        super.onPause();
    }

    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (level >= TRIM_MEMORY_RUNNING_CRITICAL || level >= TRIM_MEMORY_UI_HIDDEN) {
            releasePreviewPlayer();
            if (webView != null) {
                // Only flush decoded RAM buffers under critical pressure or when backgrounded,
                // never mid-scroll on routine TRIM_MEMORY_RUNNING_LOW notifications.
                webView.clearCache(false);
            }
        }
        if (level >= TRIM_MEMORY_UI_HIDDEN && arabicTts != null) {
            try {
                arabicTts.stop();
                arabicTts.shutdown();
            } catch (Exception ignored) {
            }
            arabicTts = null;
            isArabicTtsReady = false;
            isArabicTtsInitializing = false;
            pendingTtsUtterance = null;
        }
    }

    @Override
    public void onLowMemory() {
        super.onLowMemory();
        releasePreviewPlayer();
        if (webView != null) {
            webView.clearCache(false);
        }
    }

    private boolean hasLocationPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return true;
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_LOCATION && pendingGeoCallback != null) {
            boolean granted = false;
            for (int r : grantResults) {
                if (r == PackageManager.PERMISSION_GRANTED) {
                    granted = true;
                    break;
                }
            }
            pendingGeoCallback.invoke(pendingGeoOrigin, granted, false);
            pendingGeoCallback = null;
            pendingGeoOrigin = null;
            if (granted) {
                bgExecutor.execute(() -> NoorWidgetProvider.updateAllWidgets(MainActivity.this));
            }
        } else if (requestCode == REQ_POST_NOTIFICATIONS) {
            pushNotificationPermissionStatusToPage();
            bgExecutor.execute(() -> NoorNotificationScheduler.scheduleAll(MainActivity.this));
        }
    }

    private void pushNotificationPermissionStatusToPage() {
        if (webView == null) return;
        try {
            String statusJson = new CompassBridge().getNotificationPermissionStatus();
            final String js = "window.dispatchEvent(new CustomEvent('noorNotificationStatus',{detail:" + statusJson + "}));";
            webView.post(() -> {
                if (webView != null) {
                    webView.evaluateJavascript(js, null);
                }
            });
        } catch (Exception ignored) {
        }
    }

    private void playNativePreview(int rawResId) {
        releasePreviewPlayer();
        try {
            previewMediaPlayer = MediaPlayer.create(this, rawResId);
            if (previewMediaPlayer == null) return;
            previewMediaPlayer.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build()
            );
            previewMediaPlayer.setOnCompletionListener(mp -> {
                releasePreviewPlayer();
                if (webView != null) {
                    webView.post(() -> webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('noorAdhanPreviewEnded'));", null
                    ));
                }
            });
            previewMediaPlayer.start();
        } catch (Exception ignored) {
            releasePreviewPlayer();
        }
    }

    private void releasePreviewPlayer() {
        if (previewMediaPlayer != null) {
            try {
                if (previewMediaPlayer.isPlaying()) {
                    previewMediaPlayer.stop();
                }
            } catch (Exception ignored) {
            }
            try {
                previewMediaPlayer.release();
            } catch (Exception ignored) {
            }
            previewMediaPlayer = null;
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER && pendingFileChooserCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            pendingFileChooserCallback.onReceiveValue(results);
            pendingFileChooserCallback = null;
        }
    }

    private WebResourceResponse serveLocalAsset(String rawPath) {
        String cleanPath = (rawPath == null || rawPath.equals("/") || rawPath.isEmpty())
            ? "index.html"
            : rawPath.replaceFirst("^/+", "");

        if (cleanPath.contains("..")) {
            return null;
        }

        AssetManager assets = getAssets();
        String assetFile = "public/" + cleanPath;
        InputStream stream = null;
        try {
            stream = assets.open(assetFile);
        } catch (IOException e) {
            if (!cleanPath.contains(".")) {
                cleanPath = "index.html";
                try {
                    stream = assets.open("public/index.html");
                } catch (IOException ignored) {
                    return null;
                }
            } else {
                return null;
            }
        }

        String mimeType = guessMimeType(cleanPath);
        String encoding = isTextMime(mimeType) ? "UTF-8" : null;
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "*");
        if (cleanPath.startsWith("assets/")) {
            headers.put("Cache-Control", "public, max-age=31536000, immutable");
        } else {
            headers.put("Cache-Control", "no-cache");
        }

        return new WebResourceResponse(
            mimeType,
            encoding,
            200,
            "OK",
            headers,
            new BufferedInputStream(stream, 16384)
        );
    }

    private static boolean isTextMime(String mime) {
        return mime.startsWith("text/")
            || mime.equals("application/javascript")
            || mime.equals("application/json")
            || mime.equals("image/svg+xml");
    }

    private static String guessMimeType(String path) {
        String lower = path.toLowerCase();
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ttf")) return "font/ttf";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        return "application/octet-stream";
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        cancelStartupTimers();
        mainHandler.removeCallbacksAndMessages(null);
        unregisterCompassSensors();
        if (compassSensorThread != null) {
            try {
                compassSensorThread.quitSafely();
            } catch (Exception ignored) {
            }
            compassSensorThread = null;
            compassSensorHandler = null;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && networkCallback != null) {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm != null) {
                try {
                    cm.unregisterNetworkCallback(networkCallback);
                } catch (Exception ignored) {
                }
            }
        }
        if (arabicTts != null) {
            try {
                arabicTts.stop();
                arabicTts.shutdown();
            } catch (Exception ignored) {
            }
            arabicTts = null;
            isArabicTtsReady = false;
            isArabicTtsInitializing = false;
            pendingTtsUtterance = null;
        }
        bgExecutor.shutdownNow();
        if (webView != null) {
            try {
                ViewGroup parent = (ViewGroup) webView.getParent();
                if (parent != null) {
                    parent.removeView(webView);
                }
                webView.stopLoading();
                webView.removeJavascriptInterface("NoorCompass");
                webView.destroy();
            } catch (Exception ignored) {
            }
            webView = null;
        }
        super.onDestroy();
    }
}
