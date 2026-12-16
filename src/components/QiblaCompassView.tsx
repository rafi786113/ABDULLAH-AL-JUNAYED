/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  RefreshCw,
  Navigation,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import {
  calculateQiblaBearing,
  calculateDistanceToKaaba,
} from '../utils/islamicCalculations';
import {
  CompassFilter,
  CompassStatus,
  MagneticInterferenceMonitor,
  SensorSourceLabel,
  computeAzimuthFromAccelMag,
  computeAzimuthFromEuler,
  computeAzimuthFromQuaternion,
  computeYawRateDegPerSec,
  normalizeDegrees,
} from '../utils/compassMath';
import { useUserLocation } from '../utils/useUserLocation';
import { LocationPermissionPrompt } from './LocationPermissionPrompt';
import { CitySwitcherModal } from './CitySwitcherModal';

interface QiblaCompassViewProps {
  language: ExplanationLanguage;
}

type GenericSensorInstance = {
  quaternion?: number[];
  x?: number;
  y?: number;
  z?: number;
  timestamp?: number;
  start: () => void;
  stop: () => void;
  addEventListener: (ev: string, fn: (e?: unknown) => void) => void;
  removeEventListener: (ev: string, fn: (e?: unknown) => void) => void;
};

type NoorWindow = Window & {
  __noorNativeHeading?: number;
  orientation?: number;
  NoorCompass?: {
    getHeading?: () => number;
    recalibrate?: () => void;
    hasCompassHardware?: () => boolean;
    getSensorDiagnostics?: () => string;
    setCompassActive?: (active: boolean) => void;
  };
  AbsoluteOrientationSensor?: new (opts?: {
    frequency?: number;
    referenceFrame?: 'device' | 'screen';
  }) => GenericSensorInstance;
  Magnetometer?: new (opts?: {
    frequency?: number;
    referenceFrame?: 'device' | 'screen';
  }) => GenericSensorInstance;
  Accelerometer?: new (opts?: {
    frequency?: number;
    referenceFrame?: 'device' | 'screen';
  }) => GenericSensorInstance;
  Gyroscope?: new (opts?: {
    frequency?: number;
    referenceFrame?: 'device' | 'screen';
  }) => GenericSensorInstance;
};

const getScreenOrientationAngle = (): number => {
  if (typeof window === 'undefined') return 0;
  const noorWin = window as NoorWindow;
  if (typeof window.screen?.orientation?.angle === 'number') {
    return window.screen.orientation.angle;
  }
  if (typeof noorWin.orientation === 'number') {
    return noorWin.orientation;
  }
  return 0;
};

export const QiblaCompassView: React.FC<QiblaCompassViewProps> = ({ language }) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const {
    location,
    isRequesting,
    error,
    isDenied,
    requestLocation,
    setManualLocation,
  } = useUserLocation({ autoTrack: true });

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [dialHeading, setDialHeading] = useState<number>(0);
  const [compassStatus, setCompassStatus] = useState<CompassStatus>('initializing');
  const [sensorSource, setSensorSource] = useState<SensorSourceLabel>('manual');
  const [unavailableReason, setUnavailableReason] = useState<
    'no_magnetometer' | 'insecure_context' | 'unsupported' | 'timeout' | null
  >(null);
  const [calibrationInfo, setCalibrationInfo] = useState<{
    fieldUt: number | null;
    reason: 'field_strength' | 'accuracy' | 'instability' | null;
  }>({ fieldUt: null, reason: null });
  const [needsUserPermissionPrompt, setNeedsUserPermissionPrompt] = useState(false);

  const [manualHeadingOffset, setManualHeadingOffset] = useState<number>(0);
  const [manualActive, setManualActive] = useState<boolean>(false);
  const [showCitySwitcher, setShowCitySwitcher] = useState(false);
  const [sensorRebindKey, setSensorRebindKey] = useState(0);

  const activePriorityRef = useRef<number>(0); // 4=APK Native, 3=Absolute/WebKit, 2=W3C Abs/Mag
  const filterRef = useRef<CompassFilter>(new CompassFilter());
  const interferenceRef = useRef<MagneticInterferenceMonitor>(new MagneticInterferenceMonitor());
  const screenAngleRef = useRef<number>(getScreenOrientationAngle());
  const lastUiPushMsRef = useRef<number>(0);
  const lastDisplayedHeadingRef = useRef<number | null>(null);
  const lastNativeFreshMsRef = useRef<number>(0);
  const statusRef = useRef<CompassStatus>('initializing');

  const setStatusSynced = (next: CompassStatus) => {
    if (statusRef.current !== next) {
      statusRef.current = next;
      setCompassStatus(next);
    }
  };

  // Live Screen Orientation listener (handles portrait, landscape-left, landscape-right, 180)
  useEffect(() => {
    const syncScreenAngle = () => {
      screenAngleRef.current = getScreenOrientationAngle();
    };
    syncScreenAngle();

    const orientationObj = window.screen?.orientation;
    orientationObj?.addEventListener?.('change', syncScreenAngle);
    window.addEventListener('orientationchange', syncScreenAngle);
    window.addEventListener('resize', syncScreenAngle);

    return () => {
      orientationObj?.removeEventListener?.('change', syncScreenAngle);
      window.removeEventListener('orientationchange', syncScreenAngle);
      window.removeEventListener('resize', syncScreenAngle);
    };
  }, []);

  // Multi-tier Android (6-16+), APK WebView, Mobile Chrome & iOS Safari Compass Engine
  useEffect(() => {
    activePriorityRef.current = 0;
    filterRef.current.reset();
    interferenceRef.current.reset();
    lastUiPushMsRef.current = 0;
    lastDisplayedHeadingRef.current = null;
    lastNativeFreshMsRef.current = 0;
    setDeviceHeading(null);
    setUnavailableReason(null);
    setCalibrationInfo({ fieldUt: null, reason: null });
    setNeedsUserPermissionPrompt(false);
    setStatusSynced('initializing');

    const noorWin = window as NoorWindow;
    noorWin.NoorCompass?.setCompassActive?.(true);
    let disposed = false;
    let sawRelativeOnlyEvent = false;
    let sawHardwareMissingError = false;
    let sawPermissionDeniedError = false;
    let hasReceivedLiveReading = false;
    const stopFns: Array<() => void> = [];
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let warmupTimeout: ReturnType<typeof setTimeout> | null = null;
    let iosPromptTimeout: ReturnType<typeof setTimeout> | null = null;

    // 1. HTTPS / Secure Context check (local APK & localhost are secure contexts)
    const isSecure =
      window.isSecureContext !== false ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === 'appassets.androidplatform.net';

    if (!isSecure && typeof noorWin.NoorCompass?.getHeading !== 'function') {
      setUnavailableReason('insecure_context');
      setStatusSynced('unavailable');
      setSensorSource('manual');
      return;
    }

    // 2. Honest hardware check in Android APK
    const hasNativeBridge = typeof noorWin.NoorCompass?.getHeading === 'function';
    const nativeHasHardware =
      typeof noorWin.NoorCompass?.hasCompassHardware === 'function'
        ? Boolean(noorWin.NoorCompass.hasCompassHardware())
        : null;

    if (hasNativeBridge && nativeHasHardware === false) {
      setUnavailableReason('no_magnetometer');
      setStatusSynced('unavailable');
      setSensorSource('manual');
      return;
    }

    // 3. Honest browser API availability check
    const hasAnyBrowserCompassApi =
      hasNativeBridge ||
      'DeviceOrientationEvent' in window ||
      typeof noorWin.AbsoluteOrientationSensor === 'function' ||
      typeof noorWin.Magnetometer === 'function';

    if (!hasAnyBrowserCompassApi) {
      setUnavailableReason('unsupported');
      setStatusSynced('unavailable');
      setSensorSource('manual');
      return;
    }

    // Shared motion fusion state (Gyroscope + Accelerometer)
    let latestAccel: [number, number, number] | null = null;
    let latestGyro: { vec: [number, number, number]; ts: number } | null = null;
    let latestMotionYawRate = 0; // deg/s when DeviceMotionEvent.rotationRate is available

    const pushHeading = (
      rawHeading: number,
      priority: number,
      source: SensorSourceLabel,
      meta?: {
        fieldUt?: number | null;
        webkitAccuracy?: number | null;
        nativeNeedsCalibration?: boolean;
        forceImmediate?: boolean;
      }
    ) => {
      if (disposed || document.hidden) return;
      if (typeof rawHeading !== 'number' || !Number.isFinite(rawHeading)) return;

      const now = Date.now();
      const nativeTimedOut =
        activePriorityRef.current === 4 &&
        priority >= 2 &&
        lastNativeFreshMsRef.current > 0 &&
        now - lastNativeFreshMsRef.current > 2800;

      if (priority < activePriorityRef.current && !nativeTimedOut) return;

      if (priority === 4) {
        lastNativeFreshMsRef.current = now;
      }

      const snapImmediate =
        Boolean(meta?.forceImmediate) ||
        nativeTimedOut ||
        !hasReceivedLiveReading ||
        priority > activePriorityRef.current;

      activePriorityRef.current = priority;
      hasReceivedLiveReading = true;
      setManualActive(false);

      // Optional gyroscope delta prediction between sensor updates
      let gyroDeltaDeg = 0;
      if (latestGyro && latestAccel && now - latestGyro.ts < 120 && lastUiPushMsRef.current > 0) {
        const dtSec = Math.min(0.08, Math.max(0, (now - lastUiPushMsRef.current) / 1000));
        const yawRate = computeYawRateDegPerSec(latestGyro.vec, latestAccel);
        gyroDeltaDeg = yawRate * dtSec;
      } else if (Math.abs(latestMotionYawRate) > 0 && lastUiPushMsRef.current > 0 && latestAccel) {
        const dtSec = Math.min(0.08, Math.max(0, (now - lastUiPushMsRef.current) / 1000));
        gyroDeltaDeg = latestMotionYawRate * dtSec;
      }

      const gyroSpeed = latestGyro
        ? Math.hypot(latestGyro.vec[0], latestGyro.vec[1], latestGyro.vec[2])
        : null;
      const isGyroStill = gyroSpeed !== null ? gyroSpeed < 0.08 : false;

      const interference = interferenceRef.current.evaluate({
        timestampMs: now,
        headingDeg: normalizeDegrees(rawHeading),
        fieldUt: meta?.fieldUt,
        webkitAccuracy: meta?.webkitAccuracy,
        nativeNeedsCalibration: meta?.nativeNeedsCalibration,
        isGyroStill,
      });

      setStatusSynced(interference.needsCalibration ? 'calibration_needed' : 'active');
      setCalibrationInfo((prev) => {
        if (prev.fieldUt === interference.fieldUt && prev.reason === interference.reason) {
          return prev;
        }
        return { fieldUt: interference.fieldUt, reason: interference.reason };
      });
      setSensorSource(source);

      const { displayHeading, dialHeading: nextDial } = filterRef.current.update(rawHeading, {
        gyroDeltaDeg,
        snapImmediate,
      });

      const headingDelta =
        lastDisplayedHeadingRef.current === null
          ? 999
          : Math.abs(displayHeading - lastDisplayedHeadingRef.current);

      if (snapImmediate || (now - lastUiPushMsRef.current >= 32 && headingDelta >= 0.2)) {
        lastUiPushMsRef.current = now;
        lastDisplayedHeadingRef.current = displayHeading;
        setDeviceHeading(displayHeading);
        setDialHeading(nextDial);
      }
    };

    const readNativeSnapshot = (): {
      heading: number;
      needsCalibration?: boolean;
      magFieldUt?: number | null;
    } | null => {
      if (typeof noorWin.NoorCompass?.getHeading === 'function') {
        try {
          const bridged = noorWin.NoorCompass.getHeading();
          if (typeof bridged === 'number' && Number.isFinite(bridged) && bridged >= 0) {
            let needsCal = false;
            let magUt: number | null = null;
            if (typeof noorWin.NoorCompass.getSensorDiagnostics === 'function') {
              try {
                const diag = JSON.parse(noorWin.NoorCompass.getSensorDiagnostics()) as {
                  needsCalibration?: boolean;
                  magFieldUt?: number;
                };
                needsCal = Boolean(diag.needsCalibration);
                if (typeof diag.magFieldUt === 'number' && diag.magFieldUt > 0) {
                  magUt = diag.magFieldUt;
                }
              } catch {
                // ignore JSON parse errors
              }
            }
            return { heading: bridged, needsCalibration: needsCal, magFieldUt: magUt };
          }
          return null;
        } catch {
          return null;
        }
      }
      const cached = noorWin.__noorNativeHeading;
      if (typeof cached === 'number' && Number.isFinite(cached) && cached >= 0) {
        return { heading: cached };
      }
      return null;
    };

    // Tier 4: Android APK Native Hardware Compass Bridge
    const handleNativeCompass = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          heading?: number;
          needsCalibration?: boolean;
          magFieldUt?: number;
        }>
      ).detail;
      if (typeof detail?.heading === 'number' && Number.isFinite(detail.heading) && detail.heading >= 0) {
        pushHeading(detail.heading, 4, 'native', {
          nativeNeedsCalibration: Boolean(detail.needsCalibration),
          fieldUt:
            typeof detail.magFieldUt === 'number' && detail.magFieldUt > 0
              ? detail.magFieldUt
              : null,
        });
      }
    };

    // Tier 3A: W3C deviceorientationabsolute (Android Chrome / Edge / Samsung Internet / Firefox)
    const handleOrientationAbsolute = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || typeof e.alpha !== 'number' || !Number.isFinite(e.alpha)) {
        return;
      }
      const heading = computeAzimuthFromEuler(
        e.alpha,
        e.beta,
        e.gamma,
        screenAngleRef.current
      );
      if (heading !== null) {
        pushHeading(heading, 3, 'absolute');
      }
    };

    // Tier 3B: Safari webkitCompassHeading or standard deviceorientation when true absolute
    // NOTE: Strictly reject e.absolute === false (relative gyro only) so we never pretend relative motion is Qibla!
    const handleOrientation = (e: DeviceOrientationEvent) => {
      const webkitEvt = e as unknown as {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };
      if (
        typeof webkitEvt.webkitCompassHeading === 'number' &&
        Number.isFinite(webkitEvt.webkitCompassHeading) &&
        webkitEvt.webkitCompassHeading >= 0
      ) {
        pushHeading(webkitEvt.webkitCompassHeading, 3, 'webkit', {
          webkitAccuracy:
            typeof webkitEvt.webkitCompassAccuracy === 'number'
              ? webkitEvt.webkitCompassAccuracy
              : null,
        });
        return;
      }

      if (e.alpha === null || typeof e.alpha !== 'number' || !Number.isFinite(e.alpha)) {
        return;
      }

      if (e.absolute === false) {
        sawRelativeOnlyEvent = true;
        return;
      }

      // Accept true absolute events, OR unflagged legacy Android browsers lacking deviceorientationabsolute
      const supportsExplicitAbsoluteEvent = 'ondeviceorientationabsolute' in window;
      if (e.absolute === true || (!supportsExplicitAbsoluteEvent && e.absolute !== false)) {
        const heading = computeAzimuthFromEuler(
          e.alpha,
          e.beta,
          e.gamma,
          screenAngleRef.current
        );
        if (heading !== null) {
          pushHeading(heading, 3, 'absolute');
        }
      }
    };

    // Optional DeviceMotion gyroscope rate when Generic Gyroscope isn't available
    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      if (disposed || document.hidden) return;
      const ag = e.accelerationIncludingGravity;
      if (
        ag &&
        typeof ag.x === 'number' &&
        typeof ag.y === 'number' &&
        typeof ag.z === 'number'
      ) {
        latestAccel = [ag.x, ag.y, ag.z];
      }
      const rr = e.rotationRate;
      if (rr && typeof rr.alpha === 'number' && Number.isFinite(rr.alpha)) {
        // W3C rotationRate.alpha is CCW deg/s around screen Z; negate when device is roughly horizontal
        latestMotionYawRate = Math.abs(ag?.z ?? 0) > 6 ? -rr.alpha : 0;
      }
    };

    // Tier 2: W3C Generic Sensor API (AbsoluteOrientationSensor, Magnetometer + Accelerometer + Gyroscope)
    const startWebGenericSensors = () => {
      // Auxiliary Accelerometer (for tilt compensation + yaw projection)
      if (typeof noorWin.Accelerometer === 'function') {
        try {
          const acc = new noorWin.Accelerometer({ frequency: 25, referenceFrame: 'device' });
          const onAccReading = () => {
            if (
              typeof acc.x === 'number' &&
              typeof acc.y === 'number' &&
              typeof acc.z === 'number'
            ) {
              latestAccel = [acc.x, acc.y, acc.z];
            }
          };
          const onAccError = (ev?: unknown) => {
            const errName = (ev as { error?: { name?: string } })?.error?.name;
            if (errName === 'NotAllowedError' || errName === 'SecurityError') {
              sawPermissionDeniedError = true;
            }
            try {
              acc.stop();
            } catch {
              // ignore
            }
          };
          acc.addEventListener('reading', onAccReading);
          acc.addEventListener('error', onAccError);
          acc.start();
          stopFns.push(() => {
            try {
              acc.removeEventListener('reading', onAccReading);
              acc.removeEventListener('error', onAccError);
              acc.stop();
            } catch {
              // ignore
            }
          });
        } catch {
          // ignore
        }
      }

      // Auxiliary Gyroscope (for complementary sensor fusion)
      if (typeof noorWin.Gyroscope === 'function') {
        try {
          const gyro = new noorWin.Gyroscope({ frequency: 30, referenceFrame: 'device' });
          const onGyroReading = () => {
            if (
              typeof gyro.x === 'number' &&
              typeof gyro.y === 'number' &&
              typeof gyro.z === 'number'
            ) {
              latestGyro = { vec: [gyro.x, gyro.y, gyro.z], ts: Date.now() };
            }
          };
          const onGyroError = () => {
            try {
              gyro.stop();
            } catch {
              // ignore
            }
          };
          gyro.addEventListener('reading', onGyroReading);
          gyro.addEventListener('error', onGyroError);
          gyro.start();
          stopFns.push(() => {
            try {
              gyro.removeEventListener('reading', onGyroReading);
              gyro.removeEventListener('error', onGyroError);
              gyro.stop();
            } catch {
              // ignore
            }
          });
        } catch {
          // ignore
        }
      }

      // 2A: AbsoluteOrientationSensor (Chrome 67+ / Android WebView)
      if (typeof noorWin.AbsoluteOrientationSensor === 'function') {
        try {
          const absSensor = new noorWin.AbsoluteOrientationSensor({
            frequency: 30,
            referenceFrame: 'device',
          });
          const onAbsReading = () => {
            if (!Array.isArray(absSensor.quaternion)) return;
            const heading = computeAzimuthFromQuaternion(
              absSensor.quaternion,
              screenAngleRef.current
            );
            if (heading !== null) {
              pushHeading(heading, 2, 'absolute');
            }
          };
          const onAbsError = (ev?: unknown) => {
            const errName = (ev as { error?: { name?: string } })?.error?.name;
            if (errName === 'NotAllowedError' || errName === 'SecurityError') {
              sawPermissionDeniedError = true;
            } else if (errName === 'NotReadableError') {
              sawHardwareMissingError = true;
            }
            try {
              absSensor.stop();
            } catch {
              // ignore
            }
          };
          absSensor.addEventListener('reading', onAbsReading);
          absSensor.addEventListener('error', onAbsError);
          absSensor.start();
          stopFns.push(() => {
            try {
              absSensor.removeEventListener('reading', onAbsReading);
              absSensor.removeEventListener('error', onAbsError);
              absSensor.stop();
            } catch {
              // ignore
            }
          });
        } catch (err) {
          const errName = (err as { name?: string })?.name;
          if (errName === 'NotAllowedError' || errName === 'SecurityError') {
            sawPermissionDeniedError = true;
          }
        }
      }

      // 2B: Raw 3-Axis Magnetometer + Accelerometer (Tilt-compensated + uT magnetic field strength)
      if (typeof noorWin.Magnetometer === 'function') {
        try {
          const mag = new noorWin.Magnetometer({ frequency: 20, referenceFrame: 'device' });
          const onMagReading = () => {
            if (
              typeof mag.x !== 'number' ||
              typeof mag.y !== 'number' ||
              typeof mag.z !== 'number'
            ) {
              return;
            }
            const fieldUt = Math.hypot(mag.x, mag.y, mag.z);
            if (!Number.isFinite(fieldUt) || fieldUt < 0.5) return;

            // If a higher tier (e.g., Native APK or deviceorientationabsolute) is running,
            // still feed raw microtesla field strength to interference detector without overriding priority!
            if (activePriorityRef.current >= 3) {
              const interference = interferenceRef.current.evaluate({
                timestampMs: Date.now(),
                headingDeg: lastDisplayedHeadingRef.current ?? 0,
                fieldUt,
              });
              if (interference.needsCalibration && statusRef.current === 'active') {
                setStatusSynced('calibration_needed');
                setCalibrationInfo({ fieldUt: interference.fieldUt, reason: interference.reason });
              }
              return;
            }

            if (latestAccel) {
              const res = computeAzimuthFromAccelMag(
                latestAccel,
                [mag.x, mag.y, mag.z],
                screenAngleRef.current
              );
              if (res) {
                pushHeading(res.heading, 2, 'magnetometer', { fieldUt: res.fieldUt });
              }
            }
          };
          const onMagError = (ev?: unknown) => {
            const errName = (ev as { error?: { name?: string } })?.error?.name;
            if (errName === 'NotAllowedError' || errName === 'SecurityError') {
              sawPermissionDeniedError = true;
            } else if (errName === 'NotReadableError') {
              sawHardwareMissingError = true;
            }
            try {
              mag.stop();
            } catch {
              // ignore
            }
          };
          mag.addEventListener('reading', onMagReading);
          mag.addEventListener('error', onMagError);
          mag.start();
          stopFns.push(() => {
            try {
              mag.removeEventListener('reading', onMagReading);
              mag.removeEventListener('error', onMagError);
              mag.stop();
            } catch {
              // ignore
            }
          });
        } catch (err) {
          const errName = (err as { name?: string })?.name;
          if (errName === 'NotAllowedError' || errName === 'SecurityError') {
            sawPermissionDeniedError = true;
          }
        }
      }
    };

    // Permission check (Browser Permissions API)
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      Promise.allSettled([
        navigator.permissions.query({ name: 'magnetometer' as PermissionName }),
        navigator.permissions.query({ name: 'accelerometer' as PermissionName }),
      ]).then((results) => {
        if (disposed || hasReceivedLiveReading) return;
        const states = results
          .filter((r): r is PromiseFulfilledResult<PermissionStatus> => r.status === 'fulfilled')
          .map((r) => r.value.state);
        if (states.length > 0 && states.every((s) => s === 'denied')) {
          sawPermissionDeniedError = true;
          if (!hasNativeBridge) {
            setStatusSynced('permission_denied');
            setSensorSource('manual');
          }
        }
      });
    }

    // iOS 13+ / Safari explicit user-gesture permission detection
    const DeviceOrientationEventAny = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const requiresExplicitPrompt =
      !hasNativeBridge && typeof DeviceOrientationEventAny?.requestPermission === 'function';

    if (requiresExplicitPrompt) {
      iosPromptTimeout = setTimeout(() => {
        if (!disposed && !hasReceivedLiveReading) {
          setNeedsUserPermissionPrompt(true);
          setStatusSynced('permission_denied');
          setSensorSource('manual');
        }
      }, 450);
    }

    const handleVisibilityChange = () => {
      if (!document.hidden && hasNativeBridge) {
        const snap = readNativeSnapshot();
        if (snap) {
          pushHeading(snap.heading, 4, 'native', {
            nativeNeedsCalibration: snap.needsCalibration,
            fieldUt: snap.magFieldUt,
            forceImmediate: true,
          });
        }
      }
    };

    window.addEventListener('noorNativeCompass', handleNativeCompass);
    const useNativeOnlyPipeline = hasNativeBridge && nativeHasHardware;
    if (!useNativeOnlyPipeline) {
      window.addEventListener(
        'deviceorientationabsolute',
        handleOrientationAbsolute as EventListener,
        true
      );
      window.addEventListener('deviceorientation', handleOrientation, true);
      window.addEventListener('devicemotion', handleDeviceMotion, true);
      startWebGenericSensors();
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Check native APK bridge immediately
    const initialNative = readNativeSnapshot();
    if (initialNative !== null) {
      pushHeading(initialNative.heading, 4, 'native', {
        nativeNeedsCalibration: initialNative.needsCalibration,
        fieldUt: initialNative.magFieldUt,
        forceImmediate: true,
      });
    }

    // Native Android pushes live 'noorNativeCompass' events; only poll via JNI if push stalls > 650ms
    let lastPolledNative: number | null = null;
    if (hasNativeBridge) {
      pollTimer = setInterval(() => {
        if (disposed || document.hidden) return;
        if (Date.now() - lastNativeFreshMsRef.current < 650) return;
        const snap = readNativeSnapshot();
        if (snap !== null) {
          if (lastPolledNative === null || Math.abs(snap.heading - lastPolledNative) > 0.25) {
            lastPolledNative = snap.heading;
            lastNativeFreshMsRef.current = Date.now();
          }
          pushHeading(snap.heading, 4, 'native', {
            nativeNeedsCalibration: snap.needsCalibration,
            fieldUt: snap.magFieldUt,
          });
        }
      }, 600);
    }

    // Honest initialization timeout: if no true magnetometer / absolute compass reading arrives,
    // NEVER report fake 0° — transition cleanly to Permission Denied or Compass Sensor Unavailable.
    const warmupMs = nativeHasHardware ? 4500 : 3500;
    warmupTimeout = setTimeout(() => {
      if (disposed || hasReceivedLiveReading) return;

      const snap = readNativeSnapshot();
      if (snap !== null) {
        pushHeading(snap.heading, 4, 'native', {
          nativeNeedsCalibration: snap.needsCalibration,
          fieldUt: snap.magFieldUt,
          forceImmediate: true,
        });
        return;
      }

      if (sawPermissionDeniedError) {
        setStatusSynced('permission_denied');
        setSensorSource('manual');
      } else if (sawRelativeOnlyEvent || sawHardwareMissingError) {
        setUnavailableReason('no_magnetometer');
        setStatusSynced('unavailable');
        setSensorSource('manual');
      } else {
        setUnavailableReason('timeout');
        setStatusSynced('unavailable');
        setSensorSource('manual');
      }
    }, warmupMs);

    return () => {
      disposed = true;
      noorWin.NoorCompass?.setCompassActive?.(false);
      window.removeEventListener('noorNativeCompass', handleNativeCompass);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientationAbsolute as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('devicemotion', handleDeviceMotion, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopFns.forEach((fn) => fn());
      if (pollTimer) clearInterval(pollTimer);
      if (warmupTimeout) clearTimeout(warmupTimeout);
      if (iosPromptTimeout) clearTimeout(iosPromptTimeout);
    };
  }, [sensorRebindKey]);

  // User-gesture sensor permission request or hardware recalibration
  const requestSensorPermissionOrRecalibrate = async () => {
    const noorWin = window as NoorWindow;
    noorWin.__noorNativeHeading = undefined;

    try {
      noorWin.NoorCompass?.recalibrate?.();
    } catch {
      // ignore
    }

    const DeviceOrientationEventAny = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const DeviceMotionEventAny = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DeviceOrientationEventAny?.requestPermission === 'function') {
      try {
        const response = await DeviceOrientationEventAny.requestPermission();
        if (typeof DeviceMotionEventAny?.requestPermission === 'function') {
          await DeviceMotionEventAny.requestPermission().catch(() => 'denied');
        }
        if (response === 'denied') {
          setNeedsUserPermissionPrompt(false);
          setStatusSynced('permission_denied');
          setSensorSource('manual');
          return;
        }
      } catch (err) {
        console.warn('Sensor permission request error:', err);
        setStatusSynced('permission_denied');
        setSensorSource('manual');
        return;
      }
    }

    setNeedsUserPermissionPrompt(false);
    setManualActive(false);
    setDeviceHeading(null);
    setStatusSynced('initializing');
    setSensorRebindKey((k) => k + 1);
  };

  if (!location) {
    return (
      <LocationPermissionPrompt
        language={language}
        featureTitle="compass"
        isRequesting={isRequesting}
        error={error}
        isDenied={isDenied}
        onRequestLocation={requestLocation}
        onSelectManualCity={(lat, lon, city, country) => setManualLocation(lat, lon, city, country)}
      />
    );
  }

  const qiblaBearing = calculateQiblaBearing(location.latitude, location.longitude);
  const distanceKm = calculateDistanceToKaaba(location.latitude, location.longitude);

  const isLiveAuto =
    (compassStatus === 'active' || compassStatus === 'calibration_needed') &&
    deviceHeading !== null &&
    !manualActive;

  // Never compute or display a fake 0° heading when actual orientation is unavailable
  const effectiveHeading: number | null = isLiveAuto
    ? Math.round(deviceHeading) % 360
    : manualActive
    ? manualHeadingOffset
    : null;

  const dialRotationDeg = isLiveAuto ? -dialHeading : manualActive ? -manualHeadingOffset : 0;
  const needleRotationDeg = qiblaBearing + dialRotationDeg;

  const angleDiff =
    effectiveHeading !== null
      ? ((qiblaBearing - effectiveHeading) % 360 + 360) % 360
      : null;
  const isAligned =
    effectiveHeading !== null &&
    (isLiveAuto || manualActive) &&
    angleDiff !== null &&
    (angleDiff <= 4 || angleDiff >= 356);

  const statusBadge = (() => {
    switch (compassStatus) {
      case 'initializing':
        return {
          label: isEn
            ? 'Initializing'
            : isAr
            ? 'جاري التهيئة'
            : 'শুরু হচ্ছে (Initializing)',
          classes: 'bg-[#FDF3DC] border-[#DFC075] text-[#7A520B]',
          spin: true,
        };
      case 'active':
        return {
          label: isEn ? 'Active' : isAr ? 'نشط' : 'সক্রিয় (Active)',
          classes: 'bg-[#0F3D34] border-[#0F3D34] text-white',
          spin: false,
        };
      case 'calibration_needed':
        return {
          label: isEn
            ? 'Calibration Needed'
            : isAr
            ? 'يلزم المعايرة'
            : 'ক্যালিব্রেশন প্রয়োজন',
          classes: 'bg-[#FDF3DC] border-[#C99B3B] text-[#7A520B]',
          spin: false,
        };
      case 'permission_denied':
        return {
          label: isEn
            ? 'Permission Denied'
            : isAr
            ? 'تم رفض الإذن'
            : 'অনুমতি প্রত্যাখ্যাত',
          classes: 'bg-rose-50 border-rose-300 text-rose-700',
          spin: false,
        };
      case 'unavailable':
      default:
        return {
          label: isEn
            ? 'Compass Sensor Unavailable'
            : isAr
            ? 'مستشعر البوصلة غير متوفر'
            : 'কম্পাস সেন্সর নেই',
          classes: 'bg-[#F0E6CE] border-[#D8CBAF] text-[#4F5D57]',
          spin: false,
        };
    }
  })();

  const sourceTagText =
    sensorSource === 'native'
      ? isEn
        ? 'Hardware Compass'
        : isAr
        ? 'بوصلة الجهاز'
        : 'হার্ডওয়্যার কম্পাস'
      : sensorSource === 'webkit'
      ? isEn
        ? 'Apple Compass'
        : isAr
        ? 'بوصلة أبل'
        : 'অ্যাপল কম্পাস'
      : sensorSource === 'absolute'
      ? isEn
        ? 'True North'
        : isAr
        ? 'الشمال الحقيقي'
        : 'ট্রু নর্থ সেন্সর'
      : sensorSource === 'magnetometer'
      ? isEn
        ? 'Magnetometer'
        : isAr
        ? 'المقياس المغناطيسي'
        : 'ম্যাগনেটোমিটার'
      : '';

  const showFallbackPanel =
    compassStatus === 'permission_denied' ||
    compassStatus === 'unavailable' ||
    manualActive;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-24 space-y-6 animate-in fade-in duration-300">
      {/* Top Location and Bearing Info */}
      <div className="p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34]">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-[#B47D1E]">
                {isEn ? 'Qibla Direction' : isAr ? 'اتجاه القبلة الشريفة' : 'কিবলার দিক ও কম্পাস'}
              </span>
              <button
                type="button"
                onClick={requestLocation}
                disabled={isRequesting}
                className="p-1 text-[#5B6862] hover:text-[#0F3D34] transition-colors cursor-pointer"
                title={isEn ? 'Refresh GPS' : isAr ? 'تحديث الموقع' : 'জিপিএস রিফ্রেশ'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRequesting ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setShowCitySwitcher(true)}
                className="text-[11px] text-[#0F3D34] hover:text-[#165347] underline ml-1 cursor-pointer font-semibold"
              >
                {isEn ? 'Map / Change' : isAr ? 'الخريطة / تغيير' : 'ম্যাপ ও পরিবর্তন'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <h2 className="text-base font-bold text-[#14241F]">{location.displayName}</h2>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  location.source === 'gps'
                    ? 'bg-[#0F3D34]/10 text-[#0F3D34] border-[#0F3D34]/20'
                    : location.source === 'manual'
                    ? 'bg-[#FFFDF8] text-[#7A520B] border-[#DFC075]'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {location.source === 'gps'
                  ? location.locationProvider === 'google-geolocation'
                    ? isEn
                      ? `Google Location${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                      : isAr
                      ? `موقع Google${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}م)` : ''}`
                      : `গুগল লোকেশন${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                    : isEn
                    ? `${location.locationProvider === 'google-gps' ? 'Google GPS' : 'Live GPS'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                    : isAr
                    ? `${location.locationProvider === 'google-gps' ? 'Google GPS' : 'GPS مباشر'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}م)` : ''}`
                    : `${location.locationProvider === 'google-gps' ? 'গুগল জিপিএস' : 'লাইভ জিপিএস'}${typeof location.accuracy === 'number' ? ` (±${Math.round(location.accuracy)}m)` : ''}`
                  : location.source === 'manual'
                  ? location.locationProvider === 'google-places' ||
                    location.locationProvider === 'google-gps'
                    ? 'Google Maps'
                    : isEn
                    ? 'Manual City'
                    : isAr
                    ? 'مدينة مختارة'
                    : 'নির্বাচিত শহর'
                  : isEn
                  ? 'Default City'
                  : isAr
                  ? 'افتراضي'
                  : 'ডিফল্ট শহর'}
              </span>
            </div>
            <p className="text-[11px] text-[#5B6862] mt-0.5 leading-snug">
              {location.formattedAddress &&
              location.formattedAddress !== location.displayName
                ? `${location.formattedAddress} · `
                : ''}
              <span className="font-mono text-[10px]">
                {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-center sm:text-right">
          <div>
            <span className="text-[11px] text-[#5B6862] font-medium block">
              {isEn ? 'Qibla Angle' : isAr ? 'زاوية القبلة' : 'কিবলার কোণ'}
            </span>
            <span className="text-xl font-mono font-bold text-[#0F3D34]">
              {Math.round(qiblaBearing)}°
            </span>
          </div>

          <div className="h-8 w-px bg-[#DFD2B7]" />

          <div>
            <span className="text-[11px] text-[#5B6862] font-medium block">
              {isEn ? 'Distance to Kaaba' : isAr ? 'المسافة إلى الكعبة' : 'মক্কা থেকে দূরত্ব'}
            </span>
            <span className="text-xl font-mono font-bold text-[#0F3D34]">
              {distanceKm.toLocaleString()} km
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={requestLocation}
              disabled={isRequesting}
              className="px-3 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white font-semibold cursor-pointer"
            >
              {isEn ? 'Retry GPS' : isAr ? 'إعادة المحاولة' : 'জিপিএস চেষ্টা করুন'}
            </button>
            <button
              type="button"
              onClick={() => setShowCitySwitcher(true)}
              className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-amber-300 text-amber-900 font-semibold cursor-pointer"
            >
              {isEn ? 'Choose City' : isAr ? 'اختر مدينة' : 'শহর বাছুন'}
            </button>
          </div>
        </div>
      )}

      {/* Alignment Status Banner */}
      <div
        className={`p-3.5 rounded-2xl border text-center transition-all ${
          isAligned
            ? 'bg-[#0F3D34] border-[#0F3D34] text-white shadow-md'
            : 'bg-[#FAF3E3] border-[#E6DAC0] text-[#4F5D57]'
        }`}
      >
        <div className="flex items-center justify-center gap-2 font-semibold text-sm">
          {isAligned ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-[#F3DC9F] animate-bounce" />
              <span className="text-white">
                {isEn
                  ? 'Aligned with the Holy Kaaba (Qibla)!'
                  : isAr
                  ? 'أنت مواجه للكعبة المشرفة تماماً!'
                  : 'আপনি সরাসরি পবিত্র কাবার (কিবলা) মুখোমুখি হয়েছেন!'}
              </span>
            </>
          ) : effectiveHeading === null ? (
            <>
              <Navigation className="w-4 h-4 text-[#B47D1E] transform -rotate-45" />
              <span>
                {compassStatus === 'initializing'
                  ? isEn
                    ? `Initializing compass sensor for Qibla (${Math.round(qiblaBearing)}°)...`
                    : isAr
                    ? `جاري تهيئة مستشعر البوصلة للقبلة (${Math.round(qiblaBearing)}°)...`
                    : `কিবলা (${Math.round(qiblaBearing)}°) নির্ণয়ের জন্য সেন্সর প্রস্তুত হচ্ছে...`
                  : isEn
                  ? `Qibla bearing is ${Math.round(qiblaBearing)}° from True North`
                  : isAr
                  ? `اتجاه القبلة هو ${Math.round(qiblaBearing)}° من الشمال الحقيقي`
                  : `উত্তর দিক থেকে কিবলার কোণ ${Math.round(qiblaBearing)}°`}
              </span>
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4 text-[#0F3D34] transform -rotate-45" />
              <span>
                {isEn
                  ? `Rotate your phone until the needle matches the golden Kaaba (${Math.round(qiblaBearing)}°)`
                  : isAr
                  ? `قم بتدوير هاتفك حتى تطابق الإبرة اتجاه الكعبة الذهبي (${Math.round(qiblaBearing)}°)`
                  : `ফোনটি ঘুরিয়ে কাবার চিহ্নের সাথে মিলান (${Math.round(qiblaBearing)}°)`}
              </span>
            </>
          )}
        </div>
      </div>

      {/* The Visual Circular Compass Rose */}
      <div className="relative flex flex-col items-center justify-center py-6 sm:py-8">
        <div className="relative w-72 h-72 sm:w-88 sm:h-88 rounded-full border-4 border-[#DFC075] bg-gradient-to-b from-[#FFFDF8] via-[#FAF3E3] to-[#EFE2C0] shadow-[0_14px_38px_rgba(20,36,31,0.14)] flex items-center justify-center select-none overflow-hidden">
          {/* Inner subtle ring */}
          <div className="absolute inset-5 rounded-full border border-[#E6DAC0] pointer-events-none" />

          {/* Compass Rose Dial (rotates with current device heading) */}
          <div
            className="absolute inset-0 rounded-full transition-transform duration-75 ease-linear flex items-center justify-center"
            style={{
              transform: `rotate(${dialRotationDeg}deg)`,
            }}
          >
            {/* Cardinal Directions */}
            <span className="absolute top-3 font-bold text-rose-600 text-sm font-mono">N</span>
            <span className="absolute bottom-3 font-bold text-[#5B6862] text-sm font-mono">S</span>
            <span className="absolute right-3 font-bold text-[#5B6862] text-sm font-mono">E</span>
            <span className="absolute left-3 font-bold text-[#5B6862] text-sm font-mono">W</span>

            {/* Degree Markings */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <div
                key={deg}
                className="absolute w-full h-full flex items-start justify-center pointer-events-none"
                style={{ transform: `rotate(${deg}deg)` }}
              >
                <div
                  className={`w-0.5 ${
                    deg % 90 === 0 ? 'h-3 bg-[#B47D1E]' : 'h-2 bg-[#C9B997]'
                  }`}
                />
              </div>
            ))}

            {/* Kaaba Direction Marker on the dial */}
            <div
              className="absolute w-full h-full flex items-start justify-center pointer-events-none"
              style={{ transform: `rotate(${qiblaBearing}deg)` }}
            >
              <div className="flex flex-col items-center -mt-1.5">
                <div className="p-1.5 rounded-full bg-[#F3DC9F] border border-[#C99B3B] shadow-md">
                  <div className="w-4 h-4 bg-[#14241F] border border-[#DFC075] rounded-sm relative flex items-center justify-center">
                    <div className="w-full h-0.5 bg-[#E6C372] absolute top-1" />
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#0F3D34] bg-[#FFFDF8]/90 px-1.5 rounded font-mono mt-0.5 border border-[#E6DAC0]">
                  {isEn ? 'QIBLA' : isAr ? 'قبلة' : 'কিবলা'}
                </span>
              </div>
            </div>
          </div>

          {/* Fixed Center Point and Arrow Needle */}
          <div className="relative z-10 flex flex-col items-center justify-center pointer-events-none">
            <div
              className="w-48 h-48 sm:w-56 sm:h-56 flex items-start justify-center transition-transform duration-75 ease-linear"
              style={{
                transform: `rotate(${needleRotationDeg}deg)`,
              }}
            >
              <div className="w-1.5 h-24 bg-gradient-to-t from-transparent via-[#C48B28] to-[#0F3D34] rounded-full shadow-sm relative">
                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[14px] border-b-[#0F3D34] absolute -top-3 left-1/2 -translate-x-1/2" />
              </div>
            </div>

            <div className="absolute w-12 h-12 rounded-full bg-[#FFFDF8] border-2 border-[#0F3D34] shadow-md flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-[#C48B28] shadow-inner" />
            </div>
          </div>
        </div>

        {/* Current Compass Readout & Sensor Controls */}
        <div className="mt-4 text-center space-y-2.5 w-full">
          <div className="flex items-center justify-center gap-3 font-mono text-[#4F5D57] text-sm">
            <span>
              {isEn ? 'Device Heading:' : isAr ? 'اتجاه الجهاز:' : 'ফোনের দিক:'}{' '}
              <strong className={effectiveHeading === null ? 'text-[#8A948E]' : 'text-[#0F3D34]'}>
                {effectiveHeading === null ? '--°' : `${effectiveHeading}°`}
                {manualActive && effectiveHeading !== null
                  ? isEn
                    ? ' (Manual)'
                    : isAr
                    ? ' (يدوي)'
                    : ' (ম্যানুয়াল)'
                  : ''}
              </strong>
            </span>
            <span>•</span>
            <span>
              {isEn ? 'Kaaba:' : isAr ? 'الكعبة:' : 'পবিত্র কাবা:'}{' '}
              <strong className="text-[#0F3D34]">{Math.round(qiblaBearing)}°</strong>
            </span>
          </div>

          {/* Honest Explicit Sensor Status + Recalibrate Action */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusBadge.classes}`}
            >
              {statusBadge.spin && <RefreshCw className="w-3 h-3 animate-spin" />}
              {compassStatus === 'calibration_needed' && <AlertTriangle className="w-3 h-3" />}
              {compassStatus === 'permission_denied' && <ShieldAlert className="w-3 h-3" />}
              <span>{statusBadge.label}</span>
            </span>

            {isLiveAuto && sourceTagText && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#FAF3E3] border border-[#E6DAC0] text-[10px] font-medium text-[#4F5D57]">
                {sourceTagText}
              </span>
            )}

            <button
              type="button"
              onClick={requestSensorPermissionOrRecalibrate}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FAF3E3] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[11px] font-semibold text-[#0F3D34] cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{isEn ? 'Recalibrate' : isAr ? 'إعادة المعايرة' : 'রিক্যালিব্রেট'}</span>
            </button>
          </div>

          {/* Magnetic Interference / Calibration Guidance Card */}
          {compassStatus === 'calibration_needed' && (
            <div className="mt-2 p-3 rounded-xl bg-[#FDF3DC] border border-[#DFC075] max-w-md mx-auto text-left flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#B47D1E] shrink-0 mt-0.5" />
              <div className="text-xs text-[#6B4A10] space-y-0.5">
                <p className="font-semibold">
                  {calibrationInfo.reason === 'field_strength'
                    ? isEn
                      ? `Magnetic interference detected${calibrationInfo.fieldUt ? ` (${calibrationInfo.fieldUt} µT)` : ''}`
                      : isAr
                      ? `تم رصد تشويش مغناطيسي${calibrationInfo.fieldUt ? ` (${calibrationInfo.fieldUt} µT)` : ''}`
                      : `চৌম্বকীয় বাধা (Magnetic Interference) শনাক্ত হয়েছে${calibrationInfo.fieldUt ? ` (${calibrationInfo.fieldUt} µT)` : ''}`
                    : isEn
                    ? 'Compass calibration needed for higher accuracy'
                    : isAr
                    ? 'يلزم معايرة البوصلة لدقة أعلى'
                    : 'সঠিক দিকের জন্য কম্পাস ক্যালিব্রেশন প্রয়োজন'}
                </p>
                <p className="text-[11px] text-[#7A591C]">
                  {isEn
                    ? 'Move your phone smoothly in a figure-8 motion and keep away from magnetic cases or metal.'
                    : isAr
                    ? 'حرّك هاتفك بشكل رقم 8 وابتعد عن الأغطية المغناطيسية والمعادن.'
                    : 'ফোনটি ৮-আকৃতিতে (Figure-8) ঘোরান এবং চুম্বক বা ধাতব কভার থেকে দূরে রাখুন।'}
                </p>
              </div>
            </div>
          )}

          {/* Sensor Permission / Unavailable / Manual Fallback Slider Card */}
          {showFallbackPanel && (
            <div className="mt-3 p-4 rounded-2xl bg-[#FAF3E3] border border-[#E6DAC0] max-w-md mx-auto space-y-3 shadow-xs">
              <div className="flex items-start gap-2 text-xs text-[#6B4A10] font-semibold text-left">
                <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B47D1E]" />
                <span>
                  {compassStatus === 'permission_denied'
                    ? needsUserPermissionPrompt
                      ? isEn
                        ? 'Tap "Enable Compass Sensor" below to grant motion & orientation permission.'
                        : isAr
                        ? 'اضغط على "تفعيل مستشعر البوصلة" أدناه لمنح إذن الاتجاه.'
                        : 'অটো কম্পাস চালু করতে নিচের "কম্পাস সেন্সর চালু করুন" বোতামে চাপ দিন।'
                      : isEn
                      ? 'Compass sensor permission is denied in browser Site Settings. Allow Motion/Orientation sensors or use the manual slider below.'
                      : isAr
                      ? 'تم رفض إذن مستشعر البوصلة. فعّله من إعدادات المتصفح أو استخدم الشريط اليدوي.'
                      : 'ব্রাউজার সাইট সেটিংসে সেন্সর অনুমতি বন্ধ করা আছে। অনুমতি দিন অথবা নিচের ম্যানুয়াল স্লাইডার ব্যবহার করুন।'
                    : unavailableReason === 'insecure_context'
                    ? isEn
                      ? 'Automatic compass sensors require HTTPS. Open this site via HTTPS or use the manual slider below.'
                      : isAr
                      ? 'تتطلب مستشعرات البوصلة اتصال HTTPS آمن، أو استخدم الشريط اليدوي.'
                      : 'অটো কম্পাস সেন্সরের জন্য নিরাপদ HTTPS সংযোগ প্রয়োজন, অথবা ম্যানুয়াল স্লাইডার ব্যবহার করুন।'
                    : unavailableReason === 'no_magnetometer'
                    ? isEn
                      ? 'This device or browser does not provide a magnetometer (magnetic compass). Use the manual orientation slider aligned with a known direction (e.g. Sun/North).'
                      : isAr
                      ? 'هذا الجهاز لا يحتوي على مستشعر بوصلة مغناطيسي. استخدم الشريط اليدوي أدناه.'
                      : 'এই ডিভাইস বা ব্রাউজারে ম্যাগনেটোমিটার (চৌম্বক কম্পাস) সেন্সর পাওয়া যায়নি। নিচের ম্যানুয়াল স্লাইডার ব্যবহার করুন।'
                    : isEn
                    ? 'Automatic compass reading is currently unavailable. Tap Enable Sensor to retry or use the manual orientation slider below.'
                    : isAr
                    ? 'قراءة البوصلة التلقائية غير متاحة حالياً. أعد المحاولة أو استخدم الشريط اليدوي.'
                    : 'অটো কম্পাস সেন্সর থেকে তথ্য পাওয়া যাচ্ছে না। পুনরায় চেষ্টা করুন অথবা ম্যানুয়াল স্লাইডার ব্যবহার করুন।'}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={requestSensorPermissionOrRecalibrate}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
                >
                  {needsUserPermissionPrompt
                    ? isEn
                      ? 'Enable Compass Sensor'
                      : isAr
                      ? 'تفعيل مستشعر البوصلة'
                      : 'কম্পাস সেন্সর চালু করুন'
                    : isEn
                    ? 'Retry Sensor'
                    : isAr
                    ? 'إعادة المحاولة'
                    : 'আবার চেষ্টা করুন'}
                </button>
              </div>

              <div>
                <label className="text-[11px] text-[#5B6862] font-medium block mb-1">
                  {isEn ? 'Manual Orientation Slider' : isAr ? 'شريط التدوير اليدوي' : 'ম্যানুয়াল কম্পাস স্লাইডার'}:{' '}
                  <strong className="text-[#14241F]">{manualHeadingOffset}°</strong>
                </label>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={manualHeadingOffset}
                  onChange={(e) => {
                    setManualActive(true);
                    setManualHeadingOffset(Number(e.target.value));
                  }}
                  className="w-full accent-[#0F3D34] cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 64 Districts of Bangladesh City Switcher Modal */}
      <CitySwitcherModal
        isOpen={showCitySwitcher}
        onClose={() => setShowCitySwitcher(false)}
        language={language}
        currentCityName={location.displayName}
        onSelectCity={(lat, lon, city, country, extra) =>
          setManualLocation(lat, lon, city, country, extra)
        }
        onUseGps={requestLocation}
        isGpsRequesting={isRequesting}
        gpsError={error}
      />
    </div>
  );
};
