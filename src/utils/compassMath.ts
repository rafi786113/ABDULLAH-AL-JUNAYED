/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Vec3 = readonly [number, number, number];

export type CompassStatus =
  | 'initializing'
  | 'active'
  | 'calibration_needed'
  | 'permission_denied'
  | 'unavailable';

export type SensorSourceLabel =
  | 'native'
  | 'absolute'
  | 'magnetometer'
  | 'webkit'
  | 'manual';

export interface MagneticInterferenceSample {
  timestampMs: number;
  headingDeg: number;
  fieldUt?: number | null;
  webkitAccuracy?: number | null;
  nativeNeedsCalibration?: boolean;
  isGyroStill?: boolean;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeDegrees(deg: number): number {
  if (!Number.isFinite(deg)) return 0;
  return ((deg % 360) + 360) % 360;
}

/**
 * Signed shortest angular difference in (-180, 180] from `fromDeg` to `toDeg`.
 */
export function shortestSignedAngleDiff(fromDeg: number, toDeg: number): number {
  const diff = ((toDeg - fromDeg + 540) % 360) - 180;
  return diff === -180 ? 180 : diff;
}

/**
 * Computes clockwise compass heading [0, 360) from True/Magnetic North using the
 * Device-to-ENU (East-North-Up) rotation matrix columns `[colX, colY, colZ]` and
 * the current display rotation `screenAngleDeg` (0, 90, 180, 270).
 *
 * When the phone is flat or tilted up to ~75 deg, the UI-top direction vector
 * rotated by `screenAngleDeg` projects cleanly onto the horizontal East-North plane
 * with zero gimbal singularity. When held upright (>75 deg), it smoothly switches to
 * the back-of-device (`-Z`) horizontal projection so pointing the phone still tracks Qibla.
 */
export function azimuthFromEnuBasis(
  colX: Vec3,
  colY: Vec3,
  colZ: Vec3,
  screenAngleDeg = 0
): number | null {
  const sRad = normalizeDegrees(screenAngleDeg) * DEG_TO_RAD;
  const sinS = Math.sin(sRad);
  const cosS = Math.cos(sRad);

  // Screen UI-top axis in device frame is (sinS, cosS, 0)
  const topEast = colX[0] * sinS + colY[0] * cosS;
  const topNorth = colX[1] * sinS + colY[1] * cosS;
  const horizLen = Math.hypot(topEast, topNorth);

  if (horizLen >= 0.25) {
    return normalizeDegrees(Math.atan2(topEast, topNorth) * RAD_TO_DEG);
  }

  // Phone is held nearly vertical: project -Z (out the back of phone) onto EN plane
  const backEast = -colZ[0];
  const backNorth = -colZ[1];
  const backLen = Math.hypot(backEast, backNorth);
  if (backLen >= 0.05) {
    return normalizeDegrees(Math.atan2(backEast, backNorth) * RAD_TO_DEG);
  }

  return null;
}

/**
 * Computes tilt-compensated and screen-orientation-compensated compass heading
 * from W3C DeviceOrientation `(alpha, beta, gamma)` Euler Z-X'-Y'' angles.
 */
export function computeAzimuthFromEuler(
  alpha: number,
  beta: number | null | undefined,
  gamma: number | null | undefined,
  screenAngleDeg = 0
): number | null {
  if (!Number.isFinite(alpha)) return null;

  if (
    typeof beta !== 'number' ||
    typeof gamma !== 'number' ||
    !Number.isFinite(beta) ||
    !Number.isFinite(gamma)
  ) {
    return normalizeDegrees(360 - alpha + screenAngleDeg);
  }

  const aRad = alpha * DEG_TO_RAD;
  const bRad = beta * DEG_TO_RAD;
  const gRad = gamma * DEG_TO_RAD;

  const cA = Math.cos(aRad);
  const sA = Math.sin(aRad);
  const cB = Math.cos(bRad);
  const sB = Math.sin(bRad);
  const cG = Math.cos(gRad);
  const sG = Math.sin(gRad);

  // R = Rz(alpha) * Rx(beta) * Ry(gamma) columns in ENU
  const colX: Vec3 = [
    cA * cG - sA * sB * sG,
    sA * cG + cA * sB * sG,
    -cB * sG,
  ];
  const colY: Vec3 = [-sA * cB, cA * cB, sB];
  const colZ: Vec3 = [
    cA * sG + sA * sB * cG,
    sA * sG - cA * sB * cG,
    cB * cG,
  ];

  return azimuthFromEnuBasis(colX, colY, colZ, screenAngleDeg);
}

/**
 * Computes tilt-compensated and screen-orientation-compensated compass heading
 * from a W3C AbsoluteOrientationSensor unit quaternion `[x, y, z, w]`.
 */
export function computeAzimuthFromQuaternion(
  quaternion: readonly number[],
  screenAngleDeg = 0
): number | null {
  if (!Array.isArray(quaternion) || quaternion.length < 4) return null;
  const [qx, qy, qz, qw] = quaternion;
  const norm = Math.hypot(qx, qy, qz, qw);
  if (!Number.isFinite(norm) || norm < 1e-6) return null;

  const x = qx / norm;
  const y = qy / norm;
  const z = qz / norm;
  const w = qw / norm;

  const colX: Vec3 = [
    1 - 2 * (y * y + z * z),
    2 * (x * y + w * z),
    2 * (x * z - w * y),
  ];
  const colY: Vec3 = [
    2 * (x * y - w * z),
    1 - 2 * (x * x + z * z),
    2 * (y * z + w * x),
  ];
  const colZ: Vec3 = [
    2 * (x * z + w * y),
    2 * (y * z - w * x),
    1 - 2 * (x * x + y * y),
  ];

  return azimuthFromEnuBasis(colX, colY, colZ, screenAngleDeg);
}

/**
 * Computes tilt-compensated & screen-orientation-compensated compass heading
 * directly from raw 3-axis Accelerometer (m/s^2) and Magnetometer (microtesla) vectors,
 * plus the total magnetic flux density in microtesla for interference detection.
 */
export function computeAzimuthFromAccelMag(
  accel: Vec3,
  mag: Vec3,
  screenAngleDeg = 0
): { heading: number; fieldUt: number } | null {
  const [ax, ay, az] = accel;
  const [mx, my, mz] = mag;

  const normA = Math.hypot(ax, ay, az);
  const fieldUt = Math.hypot(mx, my, mz);
  if (
    !Number.isFinite(normA) ||
    !Number.isFinite(fieldUt) ||
    normA < 0.5 ||
    fieldUt < 0.5
  ) {
    return null;
  }

  // Normalized Earth-Up vector in device coordinates (proper acceleration)
  const ux = ax / normA;
  const uy = ay / normA;
  const uz = az / normA;

  // East = Mag x Up
  const exRaw = my * uz - mz * uy;
  const eyRaw = mz * ux - mx * uz;
  const ezRaw = mx * uy - my * ux;
  const normE = Math.hypot(exRaw, eyRaw, ezRaw);
  if (!Number.isFinite(normE) || normE < 1e-3) return null;

  const ex = exRaw / normE;
  const ey = eyRaw / normE;
  const ez = ezRaw / normE;

  // North = Up x East
  const nx = uy * ez - uz * ey;
  const ny = uz * ex - ux * ez;
  const nz = ux * ey - uy * ex;

  // Device->ENU matrix has rows [E; N; U], so columns are:
  const colX: Vec3 = [ex, nx, ux];
  const colY: Vec3 = [ey, ny, uy];
  const colZ: Vec3 = [ez, nz, uz];

  const heading = azimuthFromEnuBasis(colX, colY, colZ, screenAngleDeg);
  if (heading === null) return null;
  return { heading, fieldUt };
}

/**
 * Projects a device-frame gyroscope vector (rad/s) onto the Earth-Up direction
 * (from normalized accelerometer/gravity vector) to yield instantaneous clockwise
 * compass yaw rate in degrees per second.
 */
export function computeYawRateDegPerSec(gyroRadPerSec: Vec3, accelOrUp: Vec3): number {
  const [gx, gy, gz] = gyroRadPerSec;
  const [ax, ay, az] = accelOrUp;
  const normA = Math.hypot(ax, ay, az);
  if (!Number.isFinite(normA) || normA < 0.5) return 0;

  // CCW rotation around Up decreases clockwise azimuth
  const omegaUp = (gx * ax + gy * ay + gz * az) / normA;
  if (!Number.isFinite(omegaUp)) return 0;
  return -omegaUp * RAD_TO_DEG;
}

/**
 * Adaptive complementary filter + circular smoother for smooth compass rotation
 * without 359° <-> 0° wraparound glitches.
 */
export class CompassFilter {
  private smoothedHeading: number | null = null;
  private unwrappedHeading = 0;

  reset() {
    this.smoothedHeading = null;
    this.unwrappedHeading = 0;
  }

  update(
    measuredHeading: number,
    options?: {
      gyroDeltaDeg?: number;
      snapImmediate?: boolean;
    }
  ): { displayHeading: number; dialHeading: number } {
    const target = normalizeDegrees(measuredHeading);

    if (this.smoothedHeading === null || options?.snapImmediate) {
      this.smoothedHeading = target;
      if (this.smoothedHeading === target && options?.snapImmediate && this.unwrappedHeading !== 0) {
        const currentMod = normalizeDegrees(this.unwrappedHeading);
        this.unwrappedHeading += shortestSignedAngleDiff(currentMod, target);
      } else {
        this.unwrappedHeading = target;
      }
      return {
        displayHeading: Math.round(target * 10) / 10,
        dialHeading: this.unwrappedHeading,
      };
    }

    const gyroDelta = options?.gyroDeltaDeg ?? 0;
    const predicted = Number.isFinite(gyroDelta)
      ? normalizeDegrees(this.smoothedHeading + gyroDelta)
      : this.smoothedHeading;

    const innovation = shortestSignedAngleDiff(predicted, target);
    const absDelta = Math.abs(innovation);

    // Stronger gain during deliberate turns or gyro-fused steps; gentler damping on tiny noise
    const gain =
      absDelta > 90 ? 0.55 : absDelta > 20 ? 0.38 : absDelta > 2 ? 0.28 : 0.16;

    const next = normalizeDegrees(predicted + innovation * gain);
    const stepDelta = shortestSignedAngleDiff(normalizeDegrees(this.unwrappedHeading), next);
    this.unwrappedHeading += stepDelta;
    this.smoothedHeading = next;

    return {
      displayHeading: Math.round(next * 10) / 10,
      dialHeading: this.unwrappedHeading,
    };
  }
}

/**
 * Detects magnetic interference and sensor instability across Android native, iOS WebKit,
 * W3C Magnetometer (µT bounds), and erratic jitter / oscillation spikes.
 */
export class MagneticInterferenceMonitor {
  private recentSpikes: number[] = [];
  private prevSample: { ts: number; heading: number } | null = null;
  private lastInterferenceMs = 0;

  reset() {
    this.recentSpikes = [];
    this.prevSample = null;
    this.lastInterferenceMs = 0;
  }

  evaluate(sample: MagneticInterferenceSample): {
    needsCalibration: boolean;
    reason: 'field_strength' | 'accuracy' | 'instability' | null;
    fieldUt: number | null;
  } {
    const now = sample.timestampMs;
    const fieldUt =
      typeof sample.fieldUt === 'number' && Number.isFinite(sample.fieldUt) && sample.fieldUt > 0
        ? Math.round(sample.fieldUt * 10) / 10
        : null;

    if (fieldUt !== null && (fieldUt < 15 || fieldUt > 95)) {
      this.lastInterferenceMs = now;
      return { needsCalibration: true, reason: 'field_strength', fieldUt };
    }

    if (
      sample.nativeNeedsCalibration ||
      (typeof sample.webkitAccuracy === 'number' &&
        (sample.webkitAccuracy < 0 || sample.webkitAccuracy > 25))
    ) {
      this.lastInterferenceMs = now;
      return { needsCalibration: true, reason: 'accuracy', fieldUt };
    }

    // Track erratic directional reversals / spikes (>38° in <120ms while phone is still or oscillating)
    if (this.prevSample) {
      const dt = now - this.prevSample.ts;
      const jump = Math.abs(shortestSignedAngleDiff(this.prevSample.heading, sample.headingDeg));
      if (dt > 0 && dt < 220 && ((sample.isGyroStill && jump > 18) || jump > 42)) {
        this.recentSpikes.push(now);
      }
    }
    this.prevSample = { ts: now, heading: sample.headingDeg };
    this.recentSpikes = this.recentSpikes.filter((t) => now - t <= 1600);

    if (this.recentSpikes.length >= 3) {
      this.lastInterferenceMs = now;
      return { needsCalibration: true, reason: 'instability', fieldUt };
    }

    // Keep calibration guidance visible briefly (2.4s cooldown) so UI doesn't flicker
    if (this.lastInterferenceMs > 0 && now - this.lastInterferenceMs < 2400) {
      return { needsCalibration: true, reason: 'instability', fieldUt };
    }

    return { needsCalibration: false, reason: null, fieldUt };
  }
}
