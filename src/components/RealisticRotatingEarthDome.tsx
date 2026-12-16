/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import type { PrayerPhaseKey, PrayerWindowsSummary } from '../utils/islamicCalculations';

interface RealisticRotatingEarthDomeProps {
  language: ExplanationLanguage;
  latitude: number;
  longitude: number;
  cityLabel: string;
  now?: Date;
  snapshotMs?: number;
  summary: PrayerWindowsSummary;
  paused?: boolean;
  onWindowExpired?: () => void;
  onOpenSalat: () => void;
  onOpenCitySwitcher: () => void;
}

// High-resolution 1024x512 POT textures synthesized off-thread in a Web Worker
const TEX_W = 1024;
const TEX_H = 512;

interface PrayerCountdownTextProps {
  baseRemainingSeconds: number;
  snapshotMs: number;
  language: ExplanationLanguage;
  paused: boolean;
  onWindowExpired?: () => void;
}

const PrayerCountdownText: React.FC<PrayerCountdownTextProps> = React.memo(
  ({ baseRemainingSeconds, snapshotMs, language, paused, onWindowExpired }) => {
    const computeRemaining = () =>
      Math.max(0, baseRemainingSeconds - Math.floor((Date.now() - snapshotMs) / 1000));

    const [remainingSec, setRemainingSec] = useState<number>(computeRemaining);
    const expiredSentRef = useRef<number>(-1);

    useEffect(() => {
      setRemainingSec(
        Math.max(0, baseRemainingSeconds - Math.floor((Date.now() - snapshotMs) / 1000))
      );
    }, [baseRemainingSeconds, snapshotMs]);

    useEffect(() => {
      if (paused) return;
      const tick = () => {
        const next = Math.max(
          0,
          baseRemainingSeconds - Math.floor((Date.now() - snapshotMs) / 1000)
        );
        setRemainingSec(next);
        if (next === 0 && expiredSentRef.current !== snapshotMs) {
          expiredSentRef.current = snapshotMs;
          onWindowExpired?.();
        }
      };
      tick();
      const id = window.setInterval(tick, 1000);
      return () => window.clearInterval(id);
    }, [baseRemainingSeconds, snapshotMs, paused, onWindowExpired]);

    const remH = Math.floor(remainingSec / 3600);
    const remM = Math.floor((remainingSec % 3600) / 60);
    const remS = remainingSec % 60;
    const remTimer = `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;

    return (
      <div className="flex items-baseline justify-center gap-1.5 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]">
        <span className="text-[10px] sm:text-[11px] font-medium text-slate-300/90 tracking-wide">
          {language === 'en' ? 'Ends in' : language === 'ar' ? 'ينتهي خلال' : 'বাকি'}
        </span>
        <span className="text-sm sm:text-[15px] font-mono font-bold text-amber-200 tabular-nums tracking-tight">
          {remTimer}
        </span>
      </div>
    );
  }
);

interface LiveLocalClockProps {
  baseHour: number;
  baseMinute: number;
  baseSecond: number;
  snapshotMs: number;
  paused: boolean;
  isNight: boolean;
}

const LiveLocalClock: React.FC<LiveLocalClockProps> = React.memo(
  ({ baseHour, baseMinute, baseSecond, snapshotMs, paused, isNight }) => {
    const computeTimeStr = () => {
      const elapsedSec = Math.max(0, Math.floor((Date.now() - snapshotMs) / 1000));
      const totalSec = (baseHour * 3600 + baseMinute * 60 + baseSecond + elapsedSec) % 86400;
      const h24 = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
      return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    const [clockStr, setClockStr] = useState<string>(computeTimeStr);

    useEffect(() => {
      setClockStr(computeTimeStr());
    }, [baseHour, baseMinute, baseSecond, snapshotMs]);

    useEffect(() => {
      if (paused) return;
      const tick = () => setClockStr(computeTimeStr());
      tick();
      const id = window.setInterval(tick, 10000);
      return () => window.clearInterval(id);
    }, [baseHour, baseMinute, baseSecond, snapshotMs, paused]);

    return (
      <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-slate-200/90 tabular-nums tracking-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">
        {isNight ? (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-indigo-200 shrink-0" aria-hidden="true">
            <path
              d="M10.8 2.2A5.8 5.8 0 1 0 13.8 11.4 4.7 4.7 0 0 1 10.8 2.2Z"
              fill="currentColor"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true">
            <circle cx="8" cy="8" r="3.2" fill="currentColor" />
            <path
              d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        )}
        <span>{clockStr}</span>
      </div>
    );
  }
);

// Detailed continent & major island polygons [lonDeg, latDeg]
const EARTH_LAND_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 66], [-162, 70], [-156, 71], [-141, 70], [-133, 69], [-122, 72],
    [-108, 73], [-95, 73], [-82, 69], [-78, 63], [-64, 61], [-55, 52],
    [-60, 46], [-66, 44], [-70, 42], [-75, 36], [-81, 25], [-83, 29],
    [-89, 29], [-97, 26], [-97, 20], [-92, 18], [-87, 21], [-88, 16],
    [-83, 14], [-83, 9], [-78, 8], [-85, 11], [-94, 16], [-104, 19],
    [-109, 23], [-112, 28], [-115, 31], [-121, 35], [-124, 41], [-125, 48],
    [-132, 55], [-140, 60], [-150, 60], [-162, 55], [-166, 60],
  ],
  // Baffin & Arctic islands
  [[-80, 72], [-70, 71], [-63, 66], [-68, 63], [-76, 66]],
  // Cuba, Hispaniola & Puerto Rico
  [[-84.5, 22], [-75, 20], [-74.5, 20.6], [-80, 22.8]],
  [[-74.5, 18.5], [-68.5, 18.2], [-69, 19.8], [-73.5, 20]],
  // Greenland
  [
    [-52, 60], [-43, 60], [-36, 65], [-22, 70], [-18, 78], [-22, 83],
    [-46, 83], [-68, 79], [-72, 76], [-58, 70], [-53, 64],
  ],
  // Iceland
  [[-24, 64], [-14, 64.5], [-15, 66.4], [-23, 66.2]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-51, 2], [-44, -2], [-35, -6],
    [-38, -14], [-40, -21], [-48, -26], [-53, -34], [-62, -40], [-66, -47],
    [-68, -54], [-74, -52], [-74, -42], [-72, -33], [-71, -18], [-81, -5],
    [-80, 1], [-78, 6],
  ],
  // Europe (Iberia, France, Italy, Balkans, Greece, Scandinavia, European Russia)
  [
    [-9.3, 37], [-9.2, 43], [-2, 43.4], [-4.5, 48], [2, 51], [8.5, 54],
    [10, 57.5], [8, 58], [5, 61], [11, 65], [18, 69], [29, 71], [42, 68],
    [60, 68], [60, 52], [47, 46], [39, 47], [34, 45], [29, 41], [25, 40],
    [23, 37], [20, 40], [16, 38], [18, 41], [13.5, 45.5], [9, 44.3],
    [4, 43.2], [0, 39], [-5.5, 36],
  ],
  // Great Britain & Ireland
  [[-5.5, 50], [1.6, 51.2], [1.2, 53], [-1, 55.5], [-2, 57.8], [-5.2, 58.4], [-6, 55.5], [-4.8, 52]],
  [[-10.2, 51.5], [-6.2, 52.2], [-6, 55.1], [-9.6, 54.4]],
  // Sicily & Sardinia
  [[12.5, 37.8], [15.5, 38.2], [15.2, 36.8]],
  [[8.3, 39], [9.8, 39.2], [9.6, 41.2], [8.2, 40.9]],
  // Africa (sharp Horn, Red Sea coast, Gulf of Guinea, Cape)
  [
    [-17.4, 14.7], [-17, 21], [-13, 28], [-6, 35.8], [3, 36.8], [10.8, 37],
    [11.5, 33], [15, 32], [20, 32.5], [25, 31.6], [32.3, 31.2], [33.8, 28],
    [37.2, 22], [39.5, 15.5], [43.2, 12.2], [51.3, 11.8], [49, 5], [42, -1],
    [40.5, -11], [35.5, -24], [28, -33], [18.5, -34.8], [15, -26], [12, -16],
    [12, -6], [9.2, 4], [2, 6.2], [-7.5, 4.5], [-13.5, 9],
  ],
  // Madagascar
  [[44, -25.2], [47, -25], [50.2, -15], [49.2, -12], [46.5, -16], [43.8, -21]],
  // Arabian Peninsula & Asia (Anatolia, Levant, Hijaz, Yemen, Oman, Iran, India, Bengal, SE Asia, China, Korea, Kamchatka)
  [
    [26.5, 40.5], [36, 36.8], [35, 32.5], [34.5, 31], [35, 29.2], [39.2, 21.5],
    [43.4, 12.8], [48, 14], [54, 17], [59.8, 22.5], [56.2, 26.2], [51.5, 25.3],
    [49.8, 26.8], [48.5, 29.8], [52, 27.5], [56.5, 27], [62, 25.2], [67, 24.8],
    [70, 21], [72.8, 19], [75, 13], [77.5, 8.1], [80.2, 13], [85, 19.5],
    [88.5, 21.8], [91.8, 22], [93, 19.5], [96.5, 16.5], [98.5, 10], [100.5, 6],
    [103.8, 1.3], [103.5, 6], [101, 13], [105, 9], [109.2, 12.5], [108, 17],
    [106.5, 21], [114.2, 22.3], [120, 25], [122, 31], [120, 34.5], [122.5, 37.5],
    [119, 39.5], [124, 40], [126.5, 35], [129.3, 35.5], [129, 40], [131.5, 43],
    [136, 45], [141, 52], [139, 57], [150, 60], [157, 51], [162, 56],
    [172, 65], [178, 66], [165, 70], [140, 73], [104, 77], [84, 73],
    [70, 68], [58, 55], [48, 45], [40, 43], [36, 42],
  ],
  // Sri Lanka & Taiwan
  [[79.8, 8], [80.8, 9.7], [81.9, 7.6], [80.4, 5.9]],
  [[120.2, 22.5], [121.8, 25.2], [121.5, 22.8]],
  // Japan (Kyushu, Honshu, Hokkaido)
  [[130, 31.2], [131.8, 33.4], [135.5, 34.2], [140.8, 35.8], [141.6, 40.5], [140, 41.2], [137, 37], [132.5, 35]],
  [[140.2, 41.8], [145.4, 43.4], [144.2, 44.8], [141.6, 45.4], [140, 43.2]],
  // Maritime SE Asia (Sumatra, Java, Borneo, Sulawesi, Philippines)
  [[95.3, 5.5], [99, 3.5], [104.5, -1], [105.8, -5.8], [102.2, -4.2], [97.5, 1.5]],
  [[105.8, -6.2], [114.4, -8.3], [114.2, -7], [108, -6.4]],
  [[109, -3.2], [116.5, -3.5], [118.5, 1.5], [117.5, 6.5], [114, 4.5], [109.5, 1.5]],
  [[119, -5.2], [122.8, -4.5], [121.5, -1], [125, 1.5], [120, 1]],
  [[120, 18.4], [122.5, 16], [124, 13], [121, 13.8]],
  [[122, 7], [126.4, 7], [126, 9.8], [123.5, 8.8]],
  // New Guinea
  [[131.5, -1.5], [141, -2.8], [150.5, -10.3], [143.5, -8.8], [135, -4.5]],
  // Australia & Tasmania
  [
    [114, -22], [122.5, -17.5], [131, -12], [136.5, -12.3], [142.5, -11],
    [146.5, -18.5], [153.5, -27], [150.5, -37], [141, -38.3], [131, -31.8],
    [122, -34], [115, -34.3], [113.5, -26],
  ],
  [[144.8, -41], [148.2, -41.2], [147, -43.5]],
  // New Zealand
  [[172.8, -34.5], [178.4, -37.8], [175.4, -41.4], [174, -39]],
  [[166.5, -46.2], [171, -45.8], [174, -41.4], [171.5, -42.5]],
  // Antarctica northern rim
  [[-180, -73], [-120, -74], [-60, -64], [0, -70], [70, -68], [140, -67], [180, -73], [180, -90], [-180, -90]],
];

// Inland seas carved cleanly back into deep ocean water
const INLAND_WATER_CUTOUTS: Array<Array<[number, number]>> = [
  // Black Sea
  [[27.8, 42], [33, 41.2], [41.5, 41.5], [40.5, 44.8], [33.5, 46.2], [28.5, 45.2]],
  // Caspian Sea
  [[47.2, 45.5], [53.2, 46.2], [54.2, 40.2], [51.2, 36.8], [48.8, 39.2]],
  // Persian Gulf interior
  [[48.6, 29.8], [50.8, 25.6], [55.8, 25.8], [56.2, 26.8], [52.5, 27.8]],
  // Red Sea crisp channel
  [[34.8, 28], [39.2, 21], [43.2, 12.8], [41.8, 13.2], [37.5, 20.5], [33.8, 27.6]],
  // Hudson Bay
  [[-94, 63], [-80, 62], [-78, 55], [-85, 53], [-92, 57]],
];

// Dense urban hubs for authentic night-side city light constellations [lonDeg, latDeg, radiusDeg, intensity]
const NIGHT_CITY_HUBS: Array<[number, number, number, number]> = [
  // Americas
  [-74, 41, 6.2, 1.0], [-87.5, 41.8, 5.8, 0.92], [-118.2, 34, 5.2, 0.92], [-122.4, 37.8, 3.8, 0.85],
  [-95.4, 29.8, 4.8, 0.85], [-99.1, 19.4, 4.5, 0.88], [-80.2, 25.8, 4.2, 0.82],
  [-46.6, -23.5, 5.4, 0.92], [-58.4, -34.6, 4.5, 0.88], [-74, 4.6, 3.5, 0.78],
  // Europe
  [-0.1, 51.5, 5.4, 1.0], [2.3, 48.8, 6.0, 1.0], [9.5, 50.5, 6.2, 0.96], [12.5, 42.5, 5.4, 0.95],
  [-3.7, 40.4, 4.6, 0.88], [19, 51, 5.0, 0.85], [37.6, 55.7, 6.2, 0.95],
  // MENA & Sacred Cities
  [29, 41, 5.6, 0.98], [31.2, 30, 5.6, 1.0], [32.4, 26.5, 3.8, 0.9], [35.5, 32.5, 4.6, 0.92],
  [39.8, 21.4, 4.6, 1.0], [39.6, 24.5, 3.6, 0.95], [46.7, 24.7, 5.4, 0.96], [55.3, 25.2, 5.4, 0.98],
  [44.4, 33.3, 4.2, 0.88], [51.4, 35.7, 5.4, 0.92], [3.1, 36.7, 4.0, 0.84], [-7.6, 33.6, 3.8, 0.82],
  // South Asia
  [67, 24.9, 4.8, 0.94], [74.3, 31.5, 5.6, 0.98], [77.2, 28.6, 7.2, 1.0], [83, 25.8, 6.2, 0.95],
  [72.8, 19.1, 5.6, 0.96], [77.6, 13, 5.4, 0.92], [90.4, 23.8, 6.4, 1.0], [88.4, 22.6, 5.6, 0.96],
  // East & Southeast Asia + Oceania + Southern Africa
  [100.5, 13.7, 4.6, 0.92], [103.8, 1.3, 4.2, 0.95], [106.8, -6.2, 5.6, 0.96],
  [116.4, 39.9, 7.2, 1.0], [121.5, 31.2, 6.4, 1.0], [113.8, 22.5, 5.8, 1.0],
  [127, 37.5, 4.8, 0.98], [139.7, 35.7, 5.6, 1.0], [135.5, 34.7, 4.4, 0.95],
  [151.2, -33.9, 4.0, 0.86], [28, -26.2, 4.6, 0.88], [3.4, 6.5, 4.5, 0.84],
];

// Major mountain range centers [lonDeg, latDeg, radLon, radLat, boost] for crisp topographic shading
const MOUNTAIN_BELTS: Array<[number, number, number, number, number]> = [
  [85, 31, 18, 6, 0.55],     // Himalayas & Tibetan Plateau
  [52, 34, 12, 6, 0.38],     // Zagros / Iranian Plateau
  [10, 46, 8, 3.5, 0.36],    // European Alps
  [-110, 44, 10, 14, 0.40],  // Rocky Mountains
  [-71, -22, 5, 24, 0.48],   // Andes
  [37, 6, 6, 10, 0.34],      // Ethiopian Highlands / East African Rift
];

function hash2(ix: number, iy: number, periodX: number): number {
  const wx = ((ix % periodX) + periodX) % periodX;
  let h = (Math.imul(wx, 374761393) + Math.imul(iy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function tileableNoise(u: number, v: number, freqX: number, freqY: number): number {
  const fx = u * freqX;
  const fy = v * freqY;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const n00 = hash2(x0, y0, freqX);
  const n10 = hash2(x0 + 1, y0, freqX);
  const n01 = hash2(x0, y0 + 1, freqX);
  const n11 = hash2(x0 + 1, y0 + 1, freqX);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function tileableFbm(u: number, v: number, baseFreqX: number, baseFreqY: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = baseFreqX;
  let fy = baseFreqY;
  for (let o = 0; o < octaves; o++) {
    sum += tileableNoise(u, v, fx, fy) * amp;
    norm += amp;
    amp *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return sum / norm;
}

interface PackedEarthTextures {
  surfaceRgba: Uint8Array; // R, G, B, Elevation (0=water, 1..255=land elev)
  weatherRgba: Uint8Array; // R=CloudDensity, G=CityLights, B=SeaGlintMask, A=255
}

let cachedPackedTextures: PackedEarthTextures | null = null;
let pendingTexturesPromise: Promise<PackedEarthTextures> | null = null;

function yieldMainThread(ms = 0): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function drawPolysOnContext(
  ctx: CanvasRenderingContext2D,
  polys: Array<Array<[number, number]>>,
  color: string,
  w: number,
  h: number
) {
  ctx.fillStyle = color;
  for (let i = 0; i < polys.length; i++) {
    const poly = polys[i];
    ctx.beginPath();
    for (let j = 0; j < poly.length; j++) {
      const [lon, lat] = poly[j];
      const px = ((lon + 180) / 360) * w;
      const py = ((90 - lat) / 180) * h;
      if (j === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

// Background Web Worker for zero-jank 1024x512 Blue-Marble-grade procedural Earth texture synthesis.
const EARTH_TEXTURE_WORKER_SRC = `
  function hash2(ix, iy, periodX) {
    var wx = ((ix % periodX) + periodX) % periodX;
    var h = (Math.imul(wx, 374761393) + Math.imul(iy, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function tileableNoise(u, v, freqX, freqY) {
    var fx = u * freqX;
    var fy = v * freqY;
    var x0 = Math.floor(fx);
    var y0 = Math.floor(fy);
    var tx = fx - x0;
    var ty = fy - y0;
    var sx = tx * tx * (3 - 2 * tx);
    var sy = ty * ty * (3 - 2 * ty);
    var n00 = hash2(x0, y0, freqX);
    var n10 = hash2(x0 + 1, y0, freqX);
    var n01 = hash2(x0, y0 + 1, freqX);
    var n11 = hash2(x0 + 1, y0 + 1, freqX);
    var nx0 = n00 + (n10 - n00) * sx;
    var nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  }
  function tileableFbm(u, v, baseFreqX, baseFreqY, octaves) {
    var sum = 0, amp = 0.5, norm = 0, fx = baseFreqX, fy = baseFreqY;
    for (var o = 0; o < octaves; o++) {
      sum += tileableNoise(u, v, fx, fy) * amp;
      norm += amp;
      amp *= 0.5;
      fx *= 2;
      fy *= 2;
    }
    return sum / norm;
  }
  self.onmessage = function(e) {
    var d = e.data;
    var W = d.width, H = d.height;
    var landR = new Uint8Array(d.landR);
    var shelfR = new Uint8Array(d.shelfR);
    var cityR = new Uint8Array(d.cityR);
    var mtnR = new Uint8Array(d.mtnR);
    var totalPx = W * H;
    var surfaceRgba = new Uint8Array(totalPx * 4);
    var weatherRgba = new Uint8Array(totalPx * 4);

    for (var y = 0; y < H; y++) {
      var v = y / H;
      var latDeg = 90 - v * 180;
      var absLat = Math.abs(latDeg);
      var subtropicalDryN = Math.exp(-Math.pow((latDeg - 23.5) / 11.5, 2));
      var subtropicalDryS = Math.exp(-Math.pow((latDeg + 23.5) / 9.5, 2)) * 0.65;
      var equatorialLush = Math.exp(-Math.pow(latDeg / 11.0, 2));

      for (var x = 0; x < W; x++) {
        var idx = y * W + x;
        var p4 = idx * 4;
        var u = x / W;
        var lonDeg = u * 360 - 180;

        var baseLand = landR[idx] / 255;
        var shelfGlow = shelfR[idx] / 255;
        var mtnBoost = mtnR[idx] / 255;

        var geoNoise = tileableFbm(u, v, 12, 6, 3);
        var fineNoise = tileableFbm(u + 0.37, v + 0.19, 36, 18, 2);
        var microNoise = tileableNoise(u, v, 128, 64);

        // Preserve crisp real geography while adding natural fractal coastline detail
        var perturbedLand = baseLand + (geoNoise - 0.5) * 0.24 + (fineNoise - 0.5) * 0.11;
        var isLand = perturbedLand > 0.48;

        var r = 4, g = 24, b = 58, elevByte = 0;
        if (!isLand) {
          // Deep abyssal sapphire oceans with realistic turquoise continental shelves
          var shelfFactor = Math.max(0, Math.min(1, shelfGlow * 1.45 - 0.14));
          var bathy = geoNoise * 0.35 + fineNoise * 0.15;
          r = 4 + shelfFactor * 16 + bathy * 6;
          g = 22 + shelfFactor * 74 + bathy * 15;
          b = 62 + shelfFactor * 72 + bathy * 26;
          if (absLat > 75 + (geoNoise - 0.5) * 6) {
            var iceM = Math.min(1, (absLat - (75 + (geoNoise - 0.5) * 6)) / 5);
            r = r + (216 - r) * iceM;
            g = g + (232 - g) * iceM;
            b = b + (246 - b) * iceM;
          }
          elevByte = 0;
        } else {
          // Regionally accurate aridity (Sahara, Arabia, Central Asia, Outback, SW USA vs Bengal/Amazon/Europe)
          var saharaArabia =
            Math.exp(-Math.pow((lonDeg - 26) / 36, 2)) *
            Math.exp(-Math.pow((latDeg - 23) / 11, 2));
          var centralAsiaDry =
            Math.exp(-Math.pow((lonDeg - 68) / 24, 2)) *
            Math.exp(-Math.pow((latDeg - 40) / 9, 2)) * 0.72;
          var outbackDry =
            Math.exp(-Math.pow((lonDeg - 133) / 16, 2)) *
            Math.exp(-Math.pow((latDeg + 24) / 8, 2)) * 0.85;
          var bengalLush =
            Math.exp(-Math.pow((lonDeg - 92) / 18, 2)) *
            Math.exp(-Math.pow((latDeg - 20) / 12, 2));

          var rawAridity =
            (subtropicalDryN * 0.42 + subtropicalDryS * 0.38) * (0.45 + geoNoise * 0.65) +
            saharaArabia * 0.88 +
            centralAsiaDry +
            outbackDry -
            equatorialLush * 0.52 -
            bengalLush * 0.55;
          var desertMix = Math.max(0, Math.min(1, rawAridity));

          var polarMix = Math.max(0, Math.min(1, (absLat - 61 + (geoNoise - 0.5) * 11) / 11));
          var ridge = Math.abs(fineNoise - 0.5) * 2.0;
          var elev = Math.max(
            0.05,
            Math.min(1, (perturbedLand - 0.48) * 1.4 + mtnBoost * 0.82 + (1.0 - ridge) * mtnBoost * 0.28 + (fineNoise - 0.48) * 0.42)
          );

          // Rich Blue-Marble emerald/olive forest & savanna tones
          var vegR = 22 + fineNoise * 26 + microNoise * 7 - equatorialLush * 6;
          var vegG = 66 + fineNoise * 42 + microNoise * 9 + equatorialLush * 12;
          var vegB = 34 + fineNoise * 16;

          // Warm ochre / sandstone Sahara & Arabian tones
          var desR = 178 + fineNoise * 30 + microNoise * 10;
          var desG = 145 + fineNoise * 24 + microNoise * 8;
          var desB = 98 + fineNoise * 18;

          r = vegR + (desR - vegR) * desertMix;
          g = vegG + (desG - vegG) * desertMix;
          b = vegB + (desB - vegB) * desertMix;

          // Alpine rock & snow-dusted mountain ridges
          if (elev > 0.56) {
            var rockMix = Math.min(1, (elev - 0.56) * 2.1);
            r = r + (142 - r) * rockMix * 0.68;
            g = g + (138 - g) * rockMix * 0.68;
            b = b + (134 - b) * rockMix * 0.68;
          }
          if (elev > 0.82) {
            var snowPeak = Math.min(1, (elev - 0.82) * 5.2);
            r = r + (236 - r) * snowPeak * 0.85;
            g = g + (242 - g) * snowPeak * 0.85;
            b = b + (248 - b) * snowPeak * 0.85;
          }
          if (polarMix > 0.04) {
            r = r + (230 - r) * polarMix;
            g = g + (238 - g) * polarMix;
            b = b + (248 - b) * polarMix;
          }
          elevByte = Math.max(10, Math.min(255, Math.round(elev * 255)));
        }

        surfaceRgba[p4] = Math.max(0, Math.min(255, Math.round(r)));
        surfaceRgba[p4 + 1] = Math.max(0, Math.min(255, Math.round(g)));
        surfaceRgba[p4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
        surfaceRgba[p4 + 3] = elevByte;

        // Multi-scale orbital cyclone/trade-wind cloud deck (wispy & crisp, never muddy)
        var latBeltCloud = 0.85 + 0.25 * Math.exp(-Math.pow((absLat - 48) / 14, 2)) + 0.18 * equatorialLush;
        var swirl = tileableFbm(u + fineNoise * 0.055, v, 8, 4, 3);
        var wisp = tileableFbm(u * 1.6 + swirl * 0.18, v + swirl * 0.09, 22, 12, 3);
        var rawCloud = (swirl * 0.52 + wisp * 0.48) * latBeltCloud - 0.50;
        var cloudByte = Math.max(0, Math.min(255, Math.round(rawCloud * 2.85 * 255)));

        // Fine sparkling golden urban networks on land
        var cityByte = 0;
        if (isLand && cityR[idx] > 2) {
          var hub = cityR[idx] / 255;
          var webA = Math.abs(tileableFbm(u * 1.85 + 0.11, v * 1.85 + 0.23, 48, 24, 2) - 0.5);
          var filament = webA < 0.025 ? (0.025 - webA) / 0.025 : 0;
          var sparkle = microNoise > 0.82 ? (microNoise - 0.82) / 0.18 : 0;
          var rawCity = hub * (0.24 + filament * 1.55 + sparkle * 1.45);
          cityByte = Math.min(255, Math.round(rawCity * 255));
        }

        weatherRgba[p4] = cloudByte;
        weatherRgba[p4 + 1] = cityByte;
        weatherRgba[p4 + 2] = isLand ? 0 : 255;
        weatherRgba[p4 + 3] = 255;
      }
    }
    self.postMessage(
      { surfaceRgba: surfaceRgba.buffer, weatherRgba: weatherRgba.buffer },
      [surfaceRgba.buffer, weatherRgba.buffer]
    );
  };
`;

function synthesizeEarthTexturesInWorker(
  landData: Uint8ClampedArray,
  shelfData: Uint8ClampedArray,
  cityMaskData: Uint8ClampedArray,
  mtnMaskData: Uint8ClampedArray
): Promise<PackedEarthTextures | null> {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    let url = '';
    let worker: Worker | null = null;
    try {
      const totalPx = TEX_W * TEX_H;
      const landR = new Uint8Array(totalPx);
      const shelfR = new Uint8Array(totalPx);
      const cityR = new Uint8Array(totalPx);
      const mtnR = new Uint8Array(totalPx);
      for (let i = 0; i < totalPx; i++) {
        const p4 = i * 4;
        landR[i] = landData[p4];
        shelfR[i] = shelfData[p4];
        cityR[i] = cityMaskData[p4];
        mtnR[i] = mtnMaskData[p4];
      }
      const blob = new Blob([EARTH_TEXTURE_WORKER_SRC], { type: 'application/javascript' });
      url = URL.createObjectURL(blob);
      worker = new Worker(url);
      const cleanup = () => {
        if (worker) {
          worker.terminate();
          worker = null;
        }
        if (url) {
          URL.revokeObjectURL(url);
          url = '';
        }
      };
      worker.onmessage = (ev: MessageEvent<{ surfaceRgba: ArrayBuffer; weatherRgba: ArrayBuffer }>) => {
        const { surfaceRgba, weatherRgba } = ev.data || {};
        cleanup();
        if (surfaceRgba && weatherRgba) {
          resolve({
            surfaceRgba: new Uint8Array(surfaceRgba),
            weatherRgba: new Uint8Array(weatherRgba),
          });
        } else {
          resolve(null);
        }
      };
      worker.onerror = () => {
        cleanup();
        resolve(null);
      };
      worker.postMessage(
        {
          width: TEX_W,
          height: TEX_H,
          landR: landR.buffer,
          shelfR: shelfR.buffer,
          cityR: cityR.buffer,
          mtnR: mtnR.buffer,
        },
        [landR.buffer, shelfR.buffer, cityR.buffer, mtnR.buffer]
      );
    } catch {
      if (worker) worker.terminate();
      if (url) URL.revokeObjectURL(url);
      resolve(null);
    }
  });
}

async function getOrBuildPackedEarthTexturesAsync(): Promise<PackedEarthTextures> {
  if (cachedPackedTextures) return cachedPackedTextures;
  if (pendingTexturesPromise) return pendingTexturesPromise;

  pendingTexturesPromise = (async () => {
    // Yield briefly so initial UI mounts instantaneously before texture synthesis
    await yieldMainThread(60);

    // 2-pass smooth coastal continental shelf halo
    const shelfTinyW = 140;
    const shelfTinyH = 70;
    const shelfTiny = document.createElement('canvas');
    shelfTiny.width = shelfTinyW;
    shelfTiny.height = shelfTinyH;
    const stCtx = shelfTiny.getContext('2d')!;
    stCtx.fillStyle = '#000';
    stCtx.fillRect(0, 0, shelfTinyW, shelfTinyH);
    drawPolysOnContext(stCtx, EARTH_LAND_POLYGONS, '#6e6e6e', shelfTinyW, shelfTinyH);
    drawPolysOnContext(stCtx, INLAND_WATER_CUTOUTS, '#202020', shelfTinyW, shelfTinyH);

    const shelfMid = document.createElement('canvas');
    shelfMid.width = 320;
    shelfMid.height = 160;
    const smCtx = shelfMid.getContext('2d')!;
    smCtx.imageSmoothingEnabled = true;
    smCtx.imageSmoothingQuality = 'high';
    smCtx.drawImage(shelfTiny, 0, 0, shelfMid.width, shelfMid.height);

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = TEX_W;
    maskCanvas.height = TEX_H;
    const mctx = maskCanvas.getContext('2d')!;
    mctx.imageSmoothingEnabled = true;
    mctx.imageSmoothingQuality = 'high';
    mctx.drawImage(shelfMid, 0, 0, TEX_W, TEX_H);
    const shelfData = mctx.getImageData(0, 0, TEX_W, TEX_H).data;

    // Crisp supersampled landmass mask
    const landMid = document.createElement('canvas');
    landMid.width = 640;
    landMid.height = 320;
    const lmCtx = landMid.getContext('2d')!;
    lmCtx.fillStyle = '#000';
    lmCtx.fillRect(0, 0, landMid.width, landMid.height);
    drawPolysOnContext(lmCtx, EARTH_LAND_POLYGONS, '#FFF', landMid.width, landMid.height);
    drawPolysOnContext(lmCtx, INLAND_WATER_CUTOUTS, '#000', landMid.width, landMid.height);

    mctx.clearRect(0, 0, TEX_W, TEX_H);
    mctx.drawImage(landMid, 0, 0, TEX_W, TEX_H);
    const landData = mctx.getImageData(0, 0, TEX_W, TEX_H).data;

    // Urban hubs mask
    const lightCanvas = document.createElement('canvas');
    lightCanvas.width = TEX_W;
    lightCanvas.height = TEX_H;
    const lctx = lightCanvas.getContext('2d')!;
    lctx.fillStyle = '#000';
    lctx.fillRect(0, 0, TEX_W, TEX_H);
    NIGHT_CITY_HUBS.forEach(([lon, lat, radDeg, inten]) => {
      const px = ((lon + 180) / 360) * TEX_W;
      const py = ((90 - lat) / 180) * TEX_H;
      const rPx = (radDeg / 180) * TEX_H * 1.4;
      const g = lctx.createRadialGradient(px, py, 0.5, px, py, rPx);
      g.addColorStop(0, `rgba(255,255,255,${inten})`);
      g.addColorStop(0.35, `rgba(255,255,255,${(inten * 0.5).toFixed(2)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(px, py, rPx, 0, Math.PI * 2);
      lctx.fill();
    });
    const cityMaskData = lctx.getImageData(0, 0, TEX_W, TEX_H).data;

    // Mountain belt elevation mask
    const mtnCanvas = document.createElement('canvas');
    mtnCanvas.width = TEX_W;
    mtnCanvas.height = TEX_H;
    const mtCtx = mtnCanvas.getContext('2d')!;
    mtCtx.fillStyle = '#000';
    mtCtx.fillRect(0, 0, TEX_W, TEX_H);
    MOUNTAIN_BELTS.forEach(([lon, lat, radLon, radLat, boost]) => {
      const cx = ((lon + 180) / 360) * TEX_W;
      const cy = ((90 - lat) / 180) * TEX_H;
      const rx = (radLon / 360) * TEX_W;
      const ry = (radLat / 180) * TEX_H;
      mtCtx.save();
      mtCtx.translate(cx, cy);
      mtCtx.scale(rx, ry);
      const grad = mtCtx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      grad.addColorStop(0, `rgba(255,255,255,${boost})`);
      grad.addColorStop(0.6, `rgba(255,255,255,${(boost * 0.4).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      mtCtx.fillStyle = grad;
      mtCtx.beginPath();
      mtCtx.arc(0, 0, 1, 0, Math.PI * 2);
      mtCtx.fill();
      mtCtx.restore();
    });
    const mtnMaskData = mtCtx.getImageData(0, 0, TEX_W, TEX_H).data;

    const workerResult = await synthesizeEarthTexturesInWorker(
      landData,
      shelfData,
      cityMaskData,
      mtnMaskData
    );
    if (workerResult) {
      cachedPackedTextures = workerResult;
      pendingTexturesPromise = null;
      return cachedPackedTextures;
    }

    await yieldMainThread(0);

    // Fallback sliced main-thread synthesis if Worker is unavailable
    const totalPx = TEX_W * TEX_H;
    const surfaceRgba = new Uint8Array(totalPx * 4);
    const weatherRgba = new Uint8Array(totalPx * 4);

    let sliceStart = performance.now();
    for (let y = 0; y < TEX_H; y++) {
      const v = y / TEX_H;
      const latDeg = 90 - v * 180;
      const absLat = Math.abs(latDeg);
      const equatorialLush = Math.exp(-Math.pow(latDeg / 11.0, 2));

      for (let x = 0; x < TEX_W; x++) {
        const idx = y * TEX_W + x;
        const p4 = idx * 4;
        const u = x / TEX_W;

        const baseLand = landData[p4] / 255;
        const shelfGlow = shelfData[p4] / 255;
        const mtnBoost = mtnMaskData[p4] / 255;

        const geoNoise = tileableFbm(u, v, 12, 6, 3);
        const fineNoise = tileableFbm(u + 0.37, v + 0.19, 36, 18, 2);
        const microNoise = tileableNoise(u, v, 128, 64);
        const perturbedLand = baseLand + (geoNoise - 0.5) * 0.24 + (fineNoise - 0.5) * 0.11;
        const isLand = perturbedLand > 0.48;

        let r = 4;
        let g = 22;
        let b = 62;
        let elevByte = 0;

        if (!isLand) {
          const shelfFactor = Math.max(0, Math.min(1, shelfGlow * 1.45 - 0.14));
          const bathy = geoNoise * 0.35 + fineNoise * 0.15;
          r = 4 + shelfFactor * 16 + bathy * 6;
          g = 22 + shelfFactor * 74 + bathy * 15;
          b = 62 + shelfFactor * 72 + bathy * 26;
          elevByte = 0;
        } else {
          const aridityBelt =
            Math.exp(-Math.pow((latDeg - 23.5) / 11.5, 2)) * 0.88 +
            Math.exp(-Math.pow((latDeg + 23.5) / 9.5, 2)) * 0.55;
          const desertMix = Math.max(0, Math.min(1, aridityBelt * (0.48 + geoNoise * 0.72) - equatorialLush * 0.45));
          const polarMix = Math.max(0, Math.min(1, (absLat - 61 + (geoNoise - 0.5) * 11) / 11));
          const elev = Math.max(0.05, Math.min(1, (perturbedLand - 0.48) * 1.4 + mtnBoost * 0.82 + (fineNoise - 0.48) * 0.42));

          const vegR = 22 + fineNoise * 26 + microNoise * 7;
          const vegG = 66 + fineNoise * 42 + microNoise * 9 + equatorialLush * 10;
          const vegB = 34 + fineNoise * 16;

          const desR = 178 + fineNoise * 30 + microNoise * 10;
          const desG = 145 + fineNoise * 24 + microNoise * 8;
          const desB = 98 + fineNoise * 18;

          r = vegR + (desR - vegR) * desertMix;
          g = vegG + (desG - vegG) * desertMix;
          b = vegB + (desB - vegB) * desertMix;

          if (elev > 0.56) {
            const rockMix = Math.min(1, (elev - 0.56) * 2.1);
            r = r + (142 - r) * rockMix * 0.68;
            g = g + (138 - g) * rockMix * 0.68;
            b = b + (134 - b) * rockMix * 0.68;
          }
          if (polarMix > 0.04) {
            r = r + (230 - r) * polarMix;
            g = g + (238 - g) * polarMix;
            b = b + (248 - b) * polarMix;
          }
          elevByte = Math.max(10, Math.min(255, Math.round(elev * 255)));
        }

        surfaceRgba[p4] = Math.max(0, Math.min(255, Math.round(r)));
        surfaceRgba[p4 + 1] = Math.max(0, Math.min(255, Math.round(g)));
        surfaceRgba[p4 + 2] = Math.max(0, Math.min(255, Math.round(b)));
        surfaceRgba[p4 + 3] = elevByte;

        const swirl = tileableFbm(u + fineNoise * 0.055, v, 8, 4, 3);
        const wisp = tileableFbm(u * 1.6 + swirl * 0.18, v + swirl * 0.09, 22, 12, 3);
        const cloudByte = Math.max(0, Math.min(255, Math.round((swirl * 0.52 + wisp * 0.48 - 0.5) * 2.85 * 255)));

        let cityByte = 0;
        if (isLand && cityMaskData[p4] > 2) {
          const hub = cityMaskData[p4] / 255;
          const webA = Math.abs(tileableFbm(u * 1.85 + 0.11, v * 1.85 + 0.23, 48, 24, 2) - 0.5);
          const filament = webA < 0.025 ? (0.025 - webA) / 0.025 : 0;
          const sparkle = microNoise > 0.82 ? (microNoise - 0.82) / 0.18 : 0;
          cityByte = Math.min(255, Math.round(hub * (0.24 + filament * 1.55 + sparkle * 1.45) * 255));
        }

        weatherRgba[p4] = cloudByte;
        weatherRgba[p4 + 1] = cityByte;
        weatherRgba[p4 + 2] = isLand ? 0 : 255;
        weatherRgba[p4 + 3] = 255;
      }

      if ((y & 3) === 3 && performance.now() - sliceStart > 4) {
        await yieldMainThread(4);
        sliceStart = performance.now();
      }
    }

    cachedPackedTextures = { surfaceRgba, weatherRgba };
    pendingTexturesPromise = null;
    return cachedPackedTextures;
  })();

  return pendingTexturesPromise;
}

const VERTEX_SHADER_SRC = `
  attribute vec2 aPos;
  uniform vec2 uRes;
  varying vec2 vPosPx;
  void main() {
    vPosPx = vec2((aPos.x * 0.5 + 0.5) * uRes.x, (0.5 - aPos.y * 0.5) * uRes.y);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision highp float;
  varying vec2 vPosPx;

  uniform vec2 uRes;
  uniform vec2 uEarthCenter;
  uniform float uEarthR;
  uniform vec2 uTiltCS;
  uniform float uSurfShift;
  uniform float uCloudShift;
  uniform vec3 uSunDir;
  uniform vec2 uSunPosPx;
  uniform float uTime;
  uniform float uDayFactor;
  uniform float uTwilightFactor;
  uniform sampler2D uSurfaceTex;
  uniform sampler2D uWeatherTex;

  float starHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec3 starField(vec2 uv, float scale, float density) {
    vec2 gv = fract(uv * scale) - 0.5;
    vec2 id = floor(uv * scale);
    float rnd = starHash(id);
    if (rnd < density) return vec3(0.0);
    vec2 offset = vec2(fract(rnd * 37.3) - 0.5, fract(rnd * 91.7) - 0.5) * 0.68;
    float d = length(gv - offset);
    float core = 1.0 - smoothstep(0.0, 0.11, d);
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.45 + rnd * 50.0);
    float mag = 0.35 + 0.65 * fract(rnd * 19.3);
    // Subtle spectral color (cool blue-white to warm pale gold)
    vec3 tint = mix(vec3(0.78, 0.88, 1.0), vec3(1.0, 0.93, 0.80), fract(rnd * 73.1));
    return tint * core * twinkle * mag;
  }

  void main() {
    vec2 d = vPosPx - uEarthCenter;
    float nx = d.x / uEarthR;
    float ny = -d.y / uEarthR;
    float r2 = nx * nx + ny * ny;
    float rDist = sqrt(r2);

    // Deep obsidian aerospace orbital sky
    vec2 uvNorm = vPosPx / uRes;
    vec3 spaceTop = vec3(0.008, 0.020, 0.038);
    vec3 spaceHorizon = mix(vec3(0.016, 0.056, 0.095), vec3(0.026, 0.088, 0.145), uDayFactor);
    vec3 skyResult = mix(spaceTop, spaceHorizon, smoothstep(0.0, 0.95, uvNorm.y));

    if (rDist >= 0.990) {
      if (rDist > 1.0) {
        vec2 starUv = vPosPx / uRes.y;
        float skyFade = smoothstep(1.002, 1.055, rDist);
        float nightVis = mix(0.65, 1.0, 1.0 - uDayFactor * 0.35);
        vec3 stars =
          starField(starUv, 22.0, 0.935) * 0.95 +
          starField(starUv + vec2(0.41, 0.23), 38.0, 0.960) * 0.55;
        skyResult += stars * skyFade * nightVis;
      }

      // Physically inspired multi-band Rayleigh outer atmospheric horizon corona
      float rimDist = max(0.0, rDist - 1.0);
      float sunProx = exp(-length(vPosPx - uSunPosPx) / (uEarthR * 0.34));
      float innerAirglow = exp(-rimDist * 58.0) * 0.58;
      float midScatter = exp(-rimDist * 19.0) * 0.28;
      float outerExosphere = exp(-rimDist * 7.5) * 0.075;

      vec3 dayRayleigh = vec3(0.18, 0.64, 0.98);
      vec3 nightRayleigh = vec3(0.10, 0.34, 0.62);
      vec3 warmTwilight = vec3(0.98, 0.66, 0.30);

      vec3 baseHalo = mix(nightRayleigh, dayRayleigh, 0.35 + 0.65 * uDayFactor);
      vec3 haloCol = mix(baseHalo, warmTwilight, sunProx * (0.28 + 0.52 * uTwilightFactor));
      skyResult += haloCol * (midScatter + outerExosphere);
      skyResult += mix(vec3(0.56, 0.88, 1.0), vec3(1.0, 0.86, 0.62), sunProx * 0.45) * innerAirglow;
    }

    vec3 col = skyResult;

    if (r2 < 1.0) {
      float nz = sqrt(max(0.0, 1.0 - r2));
      float y0 = ny * uTiltCS.x + nz * uTiltCS.y;
      float z0 = -ny * uTiltCS.y + nz * uTiltCS.x;

      float lat = asin(clamp(y0, -1.0, 1.0));
      float lam = atan(nx, z0 + 0.00001);

      // Authentic West-to-East Earth rotation (continents glide left -> right)
      float u = fract(lam / 6.28318530718 + 0.5 - uSurfShift);
      float v = clamp(0.5 - lat / 3.14159265359, 0.002, 0.998);

      vec4 surfSample = texture2D(uSurfaceTex, vec2(u, v));

      // Crisp 2-tap topographic mountain relief bump normal
      vec3 sphereNorm = vec3(nx, ny, nz);
      vec3 bumpNorm = sphereNorm;
      if (surfSample.a > 0.01) {
        float eC = surfSample.a;
        float eR = texture2D(uSurfaceTex, vec2(u + 0.0009765625, v)).a;
        float eD = texture2D(uSurfaceTex, vec2(u, v + 0.001953125)).a;
        bumpNorm = normalize(vec3(nx + (eC - eR) * 2.6, ny + (eD - eC) * 2.6, nz));
      }

      float sunDot = dot(bumpNorm, uSunDir);
      float macroSunDot = dot(sphereNorm, uSunDir);
      float dayStrength = smoothstep(-0.14, 0.42, sunDot);
      float nightStrength = smoothstep(0.20, -0.26, macroSunDot);
      float tw = (macroSunDot + 0.01) * 5.2;
      float twilight = exp(-(tw * tw));

      // Ambient orbital earthshine + direct solar irradiance + warm terminator scatter
      vec3 ambientTint = vec3(0.08, 0.12, 0.19);
      vec3 surfaceCol = surfSample.rgb * (ambientTint + vec3(1.02, 0.99, 0.95) * dayStrength * 0.96);
      surfaceCol += vec3(0.18, 0.075, 0.025) * twilight * (0.45 + 0.55 * surfSample.a);

      // Smooth Blinn-Phong ocean solar glint (fast algebraic power, zero pow())
      vec4 weatherSurf = texture2D(uWeatherTex, vec2(u, v));
      float isWater = weatherSurf.b;
      if (isWater > 0.5 && dayStrength > 0.06) {
        vec3 halfVec = normalize(uSunDir + vec3(0.0, 0.0, 1.0));
        float sp = max(0.0, dot(sphereNorm, halfVec));
        float sp2 = sp * sp;
        float sp4 = sp2 * sp2;
        float sp8 = sp4 * sp4;
        float sp16 = sp8 * sp8;
        float broadGlint = sp8 * 0.08 * dayStrength;
        float sharpGlint = (sp16 * sp16 * sp8) * 0.36 * dayStrength;
        surfaceCol += vec3(1.0, 0.94, 0.82) * (broadGlint + sharpGlint);
      }

      // Layered drifting orbital clouds with subtle projected ground shadows
      float uCloud = fract(lam / 6.28318530718 + 0.5 - uCloudShift);
      float cloudVal = texture2D(uWeatherTex, vec2(uCloud, v)).r;
      if (dayStrength > 0.02 && cloudVal > 0.04) {
        float cloudShadow = texture2D(
          uWeatherTex,
          vec2(fract(uCloud - 0.0032), clamp(v + 0.0032, 0.002, 0.998))
        ).r;
        surfaceCol *= (1.0 - cloudShadow * 0.24 * dayStrength);
      }

      vec3 cloudNight = vec3(0.09, 0.13, 0.20);
      vec3 cloudDay = vec3(0.96, 0.98, 1.0);
      vec3 cloudCol = mix(cloudNight, cloudDay, dayStrength) + vec3(0.24, 0.11, 0.045) * twilight;
      surfaceCol = mix(surfaceCol, cloudCol, cloudVal * 0.68);

      // Authentic golden city-light constellations on the dark hemisphere
      if (nightStrength > 0.01) {
        float cityLight = weatherSurf.g;
        float glow = cityLight * nightStrength * (1.0 - cloudVal * 0.58);
        surfaceCol += vec3(1.0, 0.77, 0.30) * glow * 1.55;
      }

      // Crisp Rayleigh inner atmospheric limb scattering (fast algebraic Fresnel)
      float oneMinusNz = max(0.0, 1.0 - nz);
      float rim2 = oneMinusNz * oneMinusNz;
      float rim = rim2 * rim2;
      float razorRim = rim * rim2;
      vec3 limbDay = vec3(0.24, 0.68, 0.98);
      vec3 limbTwilight = vec3(0.98, 0.68, 0.34);
      vec3 limbCol = mix(limbDay, limbTwilight, twilight * 0.55);
      surfaceCol = mix(surfaceCol, limbCol, rim * (0.28 + 0.42 * dayStrength + 0.20 * twilight));
      surfaceCol += vec3(0.55, 0.88, 1.0) * razorRim * (0.35 + 0.45 * dayStrength);

      // Sub-pixel anti-aliased sphere limb blending smoothly into outer airglow
      float edgeAlpha = clamp((1.0 - rDist) * uEarthR * 1.05, 0.0, 1.0);
      col = mix(skyResult, surfaceCol, edgeAlpha);
    }

    // Calibrated horizon Sun / Twilight solar disc glint (zero pow() calls)
    vec2 sunDelta = vPosPx - uSunPosPx;
    float sunDist = length(sunDelta);
    if (sunDist < 54.0) {
      float flareVis = mix(0.20, 0.62, uDayFactor) + uTwilightFactor * 0.24;
      float coreDisc = exp(-sunDist * 0.55) * 0.75 + exp(-sunDist * 0.14) * 0.22;
      vec2 sunDir2 = sunDelta / max(0.001, sunDist);
      float c2 = abs(sunDir2.x * sunDir2.x - sunDir2.y * sunDir2.y);
      float c2_4 = c2 * c2 * c2 * c2;
      float c2_16 = c2_4 * c2_4 * c2_4 * c2_4;
      float spikes = c2_16 * exp(-sunDist * 0.095) * 0.38;
      vec3 sunTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.91, 0.70), clamp(uDayFactor + uTwilightFactor, 0.0, 1.0));
      col += sunTint * (coreDisc + spikes) * flareVis;
    }

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function compileGlShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function getDayOfYearUtc(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = date.getTime() - start;
  return Math.max(1, Math.min(366, Math.floor(diff / 86400000)));
}

export const RealisticRotatingEarthDome: React.FC<RealisticRotatingEarthDomeProps> = React.memo(({
  language,
  latitude,
  longitude,
  cityLabel,
  now,
  snapshotMs,
  summary,
  paused = false,
  onWindowExpired,
  onOpenSalat,
  onOpenCitySwitcher,
}) => {
  const effectiveSnapshotMs = snapshotMs ?? now?.getTime() ?? Date.now();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 360, h: 240 });
  const [isDomeVisible, setIsDomeVisible] = useState<boolean>(true);
  const boxSizeRef = useRef<{ w: number; h: number }>({ w: 360, h: 240 });

  const propsRef = useRef({ latitude, longitude, summary });
  propsRef.current = { latitude, longitude, summary };

  const pausedRef = useRef<boolean>(paused);
  const offscreenRef = useRef<boolean>(false);
  pausedRef.current = paused;
  const resumeLoopRef = useRef<(() => void) | null>(null);

  const isEn = language === 'en';
  const isAr = language === 'ar';

  // Resume GPU loop cleanly as soon as splash/drawer closes
  useEffect(() => {
    if (!paused && !offscreenRef.current) {
      resumeLoopRef.current?.();
    }
  }, [paused]);

  // Pre-warm WebGL loop 140px before the dome scrolls back into view so circulation is already silky smooth
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        offscreenRef.current = !visible;
        setIsDomeVisible((prev) => (prev === visible ? prev : visible));
        if (visible && !pausedRef.current) {
          resumeLoopRef.current?.();
        }
      },
      { rootMargin: '140px 0px', threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep SVG celestial dial & Earth WebGL sphere 1:1 locked without layout reads in RAF
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 100 && rect.height > 100) {
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        if (boxSizeRef.current.w === nextW && boxSizeRef.current.h === nextH) return;
        const next = { w: nextW, h: nextH };
        boxSizeRef.current = next;
        setBoxSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : next));
      }
    };

    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Continuous, zero-stutter 60 FPS GPU WebGL 3D Earth Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanupRenderer: (() => void) | null = null;

    const initRenderer = async () => {
      const textures = await getOrBuildPackedEarthTexturesAsync();
      if (disposed) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });

      if (gl) {
        const vs = compileGlShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
        const fs = compileGlShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
        const program = vs && fs ? gl.createProgram() : null;

        if (program && vs && fs) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);

            const quadBuf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW
            );
            const aPosLoc = gl.getAttribLocation(program, 'aPos');
            gl.enableVertexAttribArray(aPosLoc);
            gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

            const uploadTexture = (unit: number, data: Uint8Array) => {
              const tex = gl.createTexture();
              gl.activeTexture(gl.TEXTURE0 + unit);
              gl.bindTexture(gl.TEXTURE_2D, tex);
              gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX_W, TEX_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
              return tex;
            };

            const surfTex = uploadTexture(0, textures.surfaceRgba);
            const weatherTex = uploadTexture(1, textures.weatherRgba);

            gl.uniform1i(gl.getUniformLocation(program, 'uSurfaceTex'), 0);
            gl.uniform1i(gl.getUniformLocation(program, 'uWeatherTex'), 1);

            const uResLoc = gl.getUniformLocation(program, 'uRes');
            const uCenterLoc = gl.getUniformLocation(program, 'uEarthCenter');
            const uEarthRLoc = gl.getUniformLocation(program, 'uEarthR');
            const uTiltLoc = gl.getUniformLocation(program, 'uTiltCS');
            const uSurfShiftLoc = gl.getUniformLocation(program, 'uSurfShift');
            const uCloudShiftLoc = gl.getUniformLocation(program, 'uCloudShift');
            const uSunDirLoc = gl.getUniformLocation(program, 'uSunDir');
            const uSunPosLoc = gl.getUniformLocation(program, 'uSunPosPx');
            const uTimeLoc = gl.getUniformLocation(program, 'uTime');
            const uDayFactorLoc = gl.getUniformLocation(program, 'uDayFactor');
            const uTwilightFactorLoc = gl.getUniformLocation(program, 'uTwilightFactor');

            let rafId = 0;
            let contextLost = false;
            let lastPerf = performance.now();
            // Monotonic clamped delta accumulator prevents any circulation jump after scrolling away
            let rotClockSec = 0;

            const drawGlFrame = (perfNow: number, advanceDt: boolean) => {
              if (advanceDt) {
                const rawDt = (perfNow - lastPerf) / 1000;
                // Clamp delta to <= 50ms so returning from off-screen or tab switch never jumps
                const dt = Math.min(0.05, Math.max(0, rawDt));
                rotClockSec += prefersReducedMotion ? dt * 0.25 : dt;
              }
              lastPerf = perfNow;

              const { w: width, h: height } = boxSizeRef.current;
              const rawDpr = window.devicePixelRatio || 1;
              // Sharp Retina rendering while keeping mobile fragment fill-rate lightweight for 60 FPS
              const dpr = Math.min(rawDpr, width < 520 ? 1.75 : 2.0);
              const targetW = Math.max(2, Math.round(width * dpr));
              const targetH = Math.max(2, Math.round(height * dpr));

              if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
                gl.viewport(0, 0, targetW, targetH);
              }

              const cx = width * 0.5;
              const sagitta = Math.min(height * 0.48, width * 0.31);
              const halfW = width * 0.5;
              const earthR = (halfW * halfW + sagitta * sagitta) / (2 * sagitta);
              const cy = height - sagitta + earthR;
              const cornerSpanHalfRad = Math.asin(Math.min(0.999, halfW / earthR));

              const { latitude: userLat, longitude: userLon, summary: curSummary } = propsRef.current;

              // Gently orient orbital camera tilt toward user's hemisphere
              const clampedTiltDeg = -Math.max(14, Math.min(30, Math.abs(userLat) * 0.55 + 12));
              const tiltRad = (clampedTiltDeg * Math.PI) / 180;
              gl.uniform2f(uTiltLoc, Math.cos(tiltRad), Math.sin(tiltRad));

              // Real astronomical solar phase from actual prayer windows (Sunrise -> Dhuhr -> Maghrib)
              const localMin =
                curSummary.localHour * 60 + curSummary.localMinute + curSummary.localSecond / 60;
              const fajrSeg = curSummary.windows.find((w) => w.key === 'Fajr');
              const sunriseSeg = curSummary.windows.find((w) => w.key === 'Sunrise');
              const maghribSeg = curSummary.windows.find((w) => w.key === 'Maghrib');
              const ishaSeg = curSummary.windows.find((w) => w.key === 'Isha');

              const fajrMin = fajrSeg?.startMinOfDay ?? 300;
              const sunriseMin = sunriseSeg?.startMinOfDay ?? 360;
              const maghribMin = maghribSeg?.startMinOfDay ?? 1080;
              const ishaMin = ishaSeg?.startMinOfDay ?? 1160;

              const dayLen = Math.max(120, maghribMin - sunriseMin);
              const isDaytime = localMin >= sunriseMin && localMin <= maghribMin;
              const isDawnTwilight = localMin >= fajrMin && localMin < sunriseMin;
              const isDuskTwilight = localMin > maghribMin && localMin <= ishaMin;

              let dayFactor = 0.0;
              let twilightFactor = 0.0;
              let sunHorizNorm = 0.0; // -1 = Eastern limb, 0 = Zenith (Dhuhr), +1 = Western limb

              if (isDaytime) {
                const dayProg = (localMin - sunriseMin) / dayLen; // 0..1
                sunHorizNorm = dayProg * 2 - 1;
                const solarElevSin = Math.sin(dayProg * Math.PI);
                dayFactor = Math.min(1, 0.35 + solarElevSin * 0.65);
                twilightFactor = Math.max(0, 1 - solarElevSin * 2.6);
              } else if (isDawnTwilight) {
                const dawnProg = (localMin - fajrMin) / Math.max(20, sunriseMin - fajrMin);
                sunHorizNorm = -0.96 + dawnProg * 0.08;
                dayFactor = dawnProg * 0.32;
                twilightFactor = 0.35 + dawnProg * 0.65;
              } else if (isDuskTwilight) {
                const duskProg = (localMin - maghribMin) / Math.max(20, ishaMin - maghribMin);
                sunHorizNorm = 0.96 - duskProg * 0.08;
                dayFactor = (1 - duskProg) * 0.32;
                twilightFactor = (1 - duskProg) * 0.95;
              } else {
                // Deep night: subtle moonlit zenith glow, Earth rotated into starry night-lights hemisphere
                sunHorizNorm = 0.14;
                dayFactor = 0.0;
                twilightFactor = 0.0;
              }

              const maxSunSpread = cornerSpanHalfRad * 0.78;
              const sunAngleRad = -Math.PI * 0.5 + sunHorizNorm * maxSunSpread;
              const sunX = cx + Math.cos(sunAngleRad) * earthR;
              const sunY = cy + Math.sin(sunAngleRad) * earthR;

              // Seasonal solar declination for authentic axial terminator angle
              const nowUtc = new Date();
              const dayOfYear = getDayOfYearUtc(nowUtc);
              const declRad = ((23.44 * Math.PI) / 180) * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));

              const sunAzX = Math.cos(sunAngleRad) * (0.42 + dayFactor * 0.42);
              const sunElevY = -Math.sin(sunAngleRad) * (0.32 + dayFactor * 0.44) + Math.sin(declRad) * 0.22;
              const sunDepthZ = isDaytime
                ? 0.36 + dayFactor * 0.28
                : isDawnTwilight || isDuskTwilight
                ? 0.06
                : -0.26;
              const lLen = Math.hypot(sunAzX, sunElevY, sunDepthZ);

              // Smooth, steady West-to-East Earth circulation anchored to observer longitude
              const baseLonOffset = userLon / 360;
              const surfShift = (((baseLonOffset + rotClockSec * (3.4 / 360)) % 1) + 1) % 1;
              const cloudShift = (((baseLonOffset + rotClockSec * (4.7 / 360)) % 1) + 1) % 1;

              gl.uniform2f(uResLoc, width, height);
              gl.uniform2f(uCenterLoc, cx, cy);
              gl.uniform1f(uEarthRLoc, earthR);
              gl.uniform1f(uSurfShiftLoc, surfShift);
              gl.uniform1f(uCloudShiftLoc, cloudShift);
              gl.uniform3f(uSunDirLoc, sunAzX / lLen, sunElevY / lLen, sunDepthZ / lLen);
              gl.uniform2f(uSunPosLoc, sunX, sunY);
              gl.uniform1f(uTimeLoc, rotClockSec);
              gl.uniform1f(uDayFactorLoc, dayFactor);
              gl.uniform1f(uTwilightFactorLoc, twilightFactor);

              gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            };

            const stopLoop = () => {
              if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            };

            const canRunLoop = () =>
              !disposed &&
              !contextLost &&
              !pausedRef.current &&
              !offscreenRef.current &&
              document.visibilityState !== 'hidden';

            const renderWebGl = (perfNow: number) => {
              rafId = 0;
              if (!canRunLoop()) {
                return;
              }
              drawGlFrame(perfNow, true);
              rafId = requestAnimationFrame(renderWebGl);
            };

            const scheduleIfActive = () => {
              if (canRunLoop() && !rafId) {
                lastPerf = performance.now();
                rafId = requestAnimationFrame(renderWebGl);
              }
            };

            resumeLoopRef.current = () => {
              lastPerf = performance.now();
              drawGlFrame(lastPerf, false);
              scheduleIfActive();
            };

            const handleContextLost = (e: Event) => {
              e.preventDefault();
              contextLost = true;
              stopLoop();
            };

            const handleContextRestored = () => {
              contextLost = false;
              lastPerf = performance.now();
              drawGlFrame(lastPerf, false);
              scheduleIfActive();
            };

            const handleVisibilityChange = () => {
              if (document.visibilityState === 'hidden') {
                stopLoop();
              } else {
                scheduleIfActive();
              }
            };

            canvas.addEventListener('webglcontextlost', handleContextLost, false);
            canvas.addEventListener('webglcontextrestored', handleContextRestored, false);
            document.addEventListener('visibilitychange', handleVisibilityChange);

            // Render initial crisp frame immediately, then run continuous 60 FPS vsync circulation
            drawGlFrame(lastPerf, false);
            scheduleIfActive();

            cleanupRenderer = () => {
              resumeLoopRef.current = null;
              stopLoop();
              canvas.removeEventListener('webglcontextlost', handleContextLost);
              canvas.removeEventListener('webglcontextrestored', handleContextRestored);
              document.removeEventListener('visibilitychange', handleVisibilityChange);
              if (surfTex) gl.deleteTexture(surfTex);
              if (weatherTex) gl.deleteTexture(weatherTex);
              if (quadBuf) gl.deleteBuffer(quadBuf);
              gl.deleteProgram(program);
              gl.deleteShader(vs);
              gl.deleteShader(fs);
            };
            return;
          }
        }
      }

      // Lightweight 2D fallback only if WebGL is unavailable on device
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d || disposed) return;

      let rafId = 0;
      const startPerf = performance.now();

      const draw2dFrame = (perfNow: number) => {
        const { w: width, h: height } = boxSizeRef.current;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
        }
        ctx2d.save();
        ctx2d.scale(dpr, dpr);
        const elapsedSec = (perfNow - startPerf) / 1000;

        const sky = ctx2d.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#02060D');
        sky.addColorStop(1, '#071B2C');
        ctx2d.fillStyle = sky;
        ctx2d.fillRect(0, 0, width, height);

        const cx = width * 0.5;
        const sagitta = Math.min(height * 0.48, width * 0.31);
        const halfW = width * 0.5;
        const earthR = (halfW * halfW + sagitta * sagitta) / (2 * sagitta);
        const cy = height - sagitta + earthR;
        const cornerSpanHalfRad = Math.asin(Math.min(0.999, halfW / earthR));

        const grad = ctx2d.createRadialGradient(cx, cy - earthR + 30, 8, cx, cy, earthR);
        grad.addColorStop(0, '#1875A8');
        grad.addColorStop(0.7, '#093152');
        grad.addColorStop(1, '#02101D');
        ctx2d.fillStyle = grad;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, earthR, -Math.PI * 0.5 - cornerSpanHalfRad, -Math.PI * 0.5 + cornerSpanHalfRad);
        ctx2d.lineTo(width, height);
        ctx2d.lineTo(0, height);
        ctx2d.closePath();
        ctx2d.fill();

        ctx2d.strokeStyle = 'rgba(125, 211, 252, 0.78)';
        ctx2d.lineWidth = 2.4 + 0.25 * Math.sin(elapsedSec * 2);
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, earthR, -Math.PI * 0.5 - cornerSpanHalfRad, -Math.PI * 0.5 + cornerSpanHalfRad);
        ctx2d.stroke();

        ctx2d.restore();
      };

      const renderFallback2d = (perfNow: number) => {
        rafId = 0;
        if (disposed || pausedRef.current || offscreenRef.current || document.visibilityState === 'hidden') return;
        draw2dFrame(perfNow);
        rafId = requestAnimationFrame(renderFallback2d);
      };

      resumeLoopRef.current = () => {
        draw2dFrame(performance.now());
        if (!disposed && !pausedRef.current && !offscreenRef.current && !rafId && document.visibilityState !== 'hidden') {
          rafId = requestAnimationFrame(renderFallback2d);
        }
      };

      draw2dFrame(startPerf);
      if (!pausedRef.current && document.visibilityState !== 'hidden') {
        rafId = requestAnimationFrame(renderFallback2d);
      }

      cleanupRenderer = () => {
        resumeLoopRef.current = null;
        if (rafId) cancelAnimationFrame(rafId);
      };
    };

    void initRenderer();

    return () => {
      disposed = true;
      cleanupRenderer?.();
    };
  }, []);

  const phaseLabels: Record<
    PrayerPhaseKey,
    { en: string; bn: string; ar: string; shortEn: string; shortBn: string; shortAr: string }
  > = {
    Fajr: { en: 'Fajr', bn: 'ফজর', ar: 'الفجر', shortEn: 'Fajr', shortBn: 'ফজর', shortAr: 'الفجر' },
    Sunrise: {
      en: 'Sunrise / Duha',
      bn: 'সূর্যোদয় ও চাশত',
      ar: 'الشروق والضحى',
      shortEn: '',
      shortBn: '',
      shortAr: '',
    },
    Dhuhr: { en: 'Dhuhr', bn: 'যোহর', ar: 'الظهر', shortEn: 'Dhuhr', shortBn: 'যোহর', shortAr: 'الظهر' },
    Asr: { en: 'Asr', bn: 'আসর', ar: 'العصر', shortEn: 'Asr', shortBn: 'আসর', shortAr: 'العصر' },
    Maghrib: {
      en: 'Maghrib',
      bn: 'মাগরিব',
      ar: 'المغرب',
      shortEn: 'Maghrib',
      shortBn: 'মাগরিব',
      shortAr: 'المغرب',
    },
    Isha: { en: 'Isha', bn: 'ইশা', ar: 'العشاء', shortEn: 'Isha', shortBn: 'ইশা', shortAr: 'العشاء' },
  };

  const regionColors: Record<PrayerPhaseKey, string> = {
    Fajr: '#67E8F9',    // dawn cyan
    Sunrise: '#64748B', // muted gap
    Dhuhr: '#FDE68A',   // zenith gold
    Asr: '#FDBA74',     // afternoon amber
    Maghrib: '#FB7185', // dusk rose
    Isha: '#A5B4FC',    // night indigo-lavender
  };

  // Exact pixel-matched concentric geometry sharing Earth dome center & curvature
  const svgW = boxSize.w;
  const svgH = boxSize.h;
  const dialCx = svgW * 0.5;
  const sagitta = Math.min(svgH * 0.48, svgW * 0.31);
  const halfW = svgW * 0.5;
  const earthR = (halfW * halfW + sagitta * sagitta) / (2 * sagitta);
  const dialCy = svgH - sagitta + earthR;
  const cornerSpanHalfRad = Math.asin(Math.min(0.999, halfW / earthR));

  // Concentric precision observatory rings above the glowing horizon
  const horizonRingR = earthR + 7;
  const trackArcR = earthR + 13;
  const tickInnerR = earthR + 17;
  const tickOuterR = earthR + 28;
  const pinInnerR = earthR + 6;
  const pinHeadR = earthR + 33;
  const labelRadius = earthR + 44;
  const totalTicks = 72; // Calibrated: 1 tick = 20 minutes across the 24-hour Fajr-to-Fajr cycle

  const maxSpanByHoriz = Math.asin(Math.min(0.92, Math.max(0.32, (svgW * 0.5 - 18) / tickOuterR)));
  const maxVertCos = Math.min(0.95, Math.max(0.35, (dialCy - (svgH - 44)) / tickOuterR));
  const maxSpanByVert = Math.acos(maxVertCos);
  const dialHalfSpan = Math.min(maxSpanByHoriz, maxSpanByVert, cornerSpanHalfRad * 0.91);
  const arcLeftTheta = Math.PI * 0.5 + dialHalfSpan;
  const arcRightTheta = Math.PI * 0.5 - dialHalfSpan;

  const fracToTheta = (frac: number) =>
    arcLeftTheta - frac * (arcLeftTheta - arcRightTheta);

  const activeSeg = summary.activeWindow;
  const tickProgressStep = Math.floor(summary.cycleProgress * totalTicks);

  // Determine real daytime vs night from actual Sunrise/Maghrib windows
  const isNightNow = useMemo(() => {
    const localMin = summary.localHour * 60 + summary.localMinute;
    const sunriseMin = summary.windows.find((w) => w.key === 'Sunrise')?.startMinOfDay ?? 360;
    const maghribMin = summary.windows.find((w) => w.key === 'Maghrib')?.startMinOfDay ?? 1080;
    return localMin < sunriseMin || localMin > maghribMin;
  }, [summary.localHour, summary.localMinute, summary.windows]);

  const dialSvgData = useMemo(() => {
    const windows = summary.windows;
    const findSeg = (frac: number) =>
      windows.find((w) => frac >= w.startFrac && frac < w.endFrac) || windows[windows.length - 1];

    const obligSegments = windows.filter((seg) => seg.isObligatory);

    const getShortLabel = (key: PrayerPhaseKey) =>
      language === 'bn'
        ? phaseLabels[key].shortBn
        : language === 'ar'
        ? phaseLabels[key].shortAr
        : phaseLabels[key].shortEn;

    // 1D Angular Repulsion Solver along a single unified concentric celestial arc:
    // eliminates messy stair-stepping while keeping exact radial pointers to each segment's true midpoint
    const minThetaBound = arcRightTheta + 0.03;
    const maxThetaBound = arcLeftTheta - 0.03;

    const labelItems = obligSegments.map((seg) => {
      const midFrac = (seg.startFrac + seg.endFrac) / 2;
      const anchorTheta = arcLeftTheta - midFrac * (arcLeftTheta - arcRightTheta);
      const shortLabel = getShortLabel(seg.key);
      const isActiveSeg = seg.key === activeSeg.key;
      const charPx = language === 'en' ? (isActiveSeg ? 6.2 : 5.5) : isActiveSeg ? 6.8 : 6.1;
      const halfArcWidthPx = (shortLabel.length * charPx + 10) * 0.5;
      const halfAng = halfArcWidthPx / labelRadius;
      return {
        seg,
        shortLabel,
        isActiveSeg,
        anchorTheta,
        theta: Math.min(maxThetaBound, Math.max(minThetaBound, anchorTheta)),
        halfAng,
      };
    });

    // Sort descending in theta (left-to-right along the upper arc)
    labelItems.sort((a, b) => b.theta - a.theta);

    for (let iter = 0; iter < 16; iter++) {
      for (let i = 0; i < labelItems.length - 1; i++) {
        const leftItem = labelItems[i];
        const rightItem = labelItems[i + 1];
        const minGap = leftItem.halfAng + rightItem.halfAng + 6 / labelRadius;
        const curGap = leftItem.theta - rightItem.theta;
        if (curGap < minGap) {
          const push = (minGap - curGap) * 0.52;
          leftItem.theta = Math.min(maxThetaBound, leftItem.theta + push);
          rightItem.theta = Math.max(minThetaBound, rightItem.theta - push);
        }
      }
      // Gentle elastic pull back toward each prayer's true astronomical midpoint
      for (let i = 0; i < labelItems.length; i++) {
        labelItems[i].theta += (labelItems[i].anchorTheta - labelItems[i].theta) * 0.08;
        labelItems[i].theta = Math.min(maxThetaBound, Math.max(minThetaBound, labelItems[i].theta));
      }
    }

    // Final strict non-overlap sweep
    for (let i = 0; i < labelItems.length - 1; i++) {
      const minGap = labelItems[i].halfAng + labelItems[i + 1].halfAng + 5 / labelRadius;
      if (labelItems[i].theta - labelItems[i + 1].theta < minGap) {
        labelItems[i + 1].theta = Math.max(minThetaBound, labelItems[i].theta - minGap);
      }
    }

    const trackPaths = windows.map((seg) => {
      const a1 = arcLeftTheta - seg.startFrac * (arcLeftTheta - arcRightTheta);
      const a2 = arcLeftTheta - seg.endFrac * (arcLeftTheta - arcRightTheta);
      const sx = dialCx + Math.cos(a1) * trackArcR;
      const sy = dialCy - Math.sin(a1) * trackArcR;
      const ex = dialCx + Math.cos(a2) * trackArcR;
      const ey = dialCy - Math.sin(a2) * trackArcR;
      const isActiveSeg = seg.key === activeSeg.key;
      return {
        key: seg.key,
        d: `M ${sx} ${sy} A ${trackArcR} ${trackArcR} 0 0 1 ${ex} ${ey}`,
        stroke: seg.isObligatory ? regionColors[seg.key] : 'rgba(148, 163, 184, 0.28)',
        strokeWidth: isActiveSeg ? '3.0' : '1.4',
        opacity: seg.isObligatory ? (isActiveSeg ? '1' : '0.45') : '0.32',
        isActiveSeg,
      };
    });

    const tickLines = Array.from({ length: totalTicks + 1 }, (_, idx) => {
      const frac = idx / totalTicks;
      const seg = findSeg(Math.min(0.9999, frac));
      const isActiveSeg = seg.key === activeSeg.key;
      const isPassed = idx < tickProgressStep;
      const isMajor = idx % 6 === 0;
      const angle = arcLeftTheta - frac * (arcLeftTheta - arcRightTheta);

      const innerR = tickInnerR;
      const outerR = isMajor ? tickOuterR + 1.8 : tickOuterR - 1.4;
      const x1 = dialCx + Math.cos(angle) * innerR;
      const y1 = dialCy - Math.sin(angle) * innerR;
      const x2 = dialCx + Math.cos(angle) * outerR;
      const y2 = dialCy - Math.sin(angle) * outerR;

      let strokeColor = 'rgba(255, 255, 255, 0.22)';
      let strokeW = isMajor ? 1.55 : 1.15;
      if (!seg.isObligatory) {
        strokeColor = isActiveSeg ? 'rgba(203, 213, 225, 0.58)' : 'rgba(148, 163, 184, 0.20)';
      } else if (isActiveSeg) {
        strokeColor = isPassed ? '#FFFFFF' : regionColors[seg.key];
        strokeW = isMajor ? 2.2 : 1.85;
      } else if (isPassed) {
        strokeColor = regionColors[seg.key];
        strokeW = isMajor ? 1.7 : 1.4;
      } else {
        strokeColor = `${regionColors[seg.key]}55`;
      }

      return { idx, x1, y1, x2, y2, strokeColor, strokeW };
    });

    const labelNodes = labelItems.map((item) => {
      const { seg, shortLabel, isActiveSeg, anchorTheta, theta } = item;
      const startAng = arcLeftTheta - seg.startFrac * (arcLeftTheta - arcRightTheta);
      const bx1 = dialCx + Math.cos(startAng) * (trackArcR - 2.5);
      const by1 = dialCy - Math.sin(startAng) * (trackArcR - 2.5);
      const bx2 = dialCx + Math.cos(startAng) * (tickOuterR + 3.5);
      const by2 = dialCy - Math.sin(startAng) * (tickOuterR + 3.5);

      const lx = Math.max(24, Math.min(svgW - 24, dialCx + Math.cos(theta) * labelRadius));
      const ly = dialCy - Math.sin(theta) * labelRadius;

      // Subtle guide hair-tick connecting exact segment midpoint to smoothed label when nudged
      const shifted = Math.abs(theta - anchorTheta) > 0.015;
      const ax1 = dialCx + Math.cos(anchorTheta) * (tickOuterR + 2);
      const ay1 = dialCy - Math.sin(anchorTheta) * (tickOuterR + 2);
      const ax2 = dialCx + Math.cos(theta) * (labelRadius - 7.5);
      const ay2 = dialCy - Math.sin(theta) * (labelRadius - 7.5);

      return {
        key: seg.key,
        color: regionColors[seg.key],
        bx1,
        by1,
        bx2,
        by2,
        shifted,
        ax1,
        ay1,
        ax2,
        ay2,
        lx,
        ly,
        isActiveSeg,
        shortLabel,
      };
    });

    return { trackPaths, tickLines, labelNodes };
  }, [
    svgW,
    svgH,
    dialCx,
    dialCy,
    trackArcR,
    tickInnerR,
    tickOuterR,
    labelRadius,
    arcLeftTheta,
    arcRightTheta,
    summary.windows,
    activeSeg.key,
    tickProgressStep,
    language,
  ]);

  const pinAngle = fracToTheta(summary.cycleProgress);
  const pinX1 = dialCx + Math.cos(pinAngle) * pinInnerR;
  const pinY1 = dialCy - Math.sin(pinAngle) * pinInnerR;
  const pinX2 = dialCx + Math.cos(pinAngle) * pinHeadR;
  const pinY2 = dialCy - Math.sin(pinAngle) * pinHeadR;

  const activeName = phaseLabels[activeSeg.key]?.[language] || activeSeg.key;
  const activeAccent = regionColors[activeSeg.key] || '#FDE68A';

  const horizonStartX = dialCx + Math.cos(arcLeftTheta) * horizonRingR;
  const horizonStartY = dialCy - Math.sin(arcLeftTheta) * horizonRingR;
  const horizonEndX = dialCx + Math.cos(arcRightTheta) * horizonRingR;
  const horizonEndY = dialCy - Math.sin(arcRightTheta) * horizonRingR;

  return (
    <div
      ref={containerRef}
      role="button"
      tabIndex={0}
      onClick={onOpenSalat}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenSalat();
        }
      }}
      className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[#1B423D] shadow-md hover:shadow-lg transition-shadow cursor-pointer h-[238px] sm:h-[256px] bg-[#02060D] select-none [contain:layout_style]"
    >
      {/* Hardware-Accelerated Continuous 60 FPS WebGL Earth & Starfield Canvas */}
      <div className="absolute inset-0 pointer-events-none [contain:strict]">
        <canvas
          ref={canvasRef}
          className="block w-full h-full transform-gpu"
          aria-hidden="true"
        />
      </div>

      {/* Measured contrast scrim for crisp readability across bright oceans, deserts, and clouds */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none bg-gradient-to-t from-[#020810]/90 via-[#020810]/48 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 h-12 pointer-events-none bg-gradient-to-b from-[#02060D]/75 to-transparent"
        aria-hidden="true"
      />

      {/* Top Observatory Ribbon: Clean Live Clock (Left) & Interactive Location Switcher (Right) */}
      <div className="absolute inset-x-3 top-2.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
        <LiveLocalClock
          baseHour={summary.localHour}
          baseMinute={summary.localMinute}
          baseSecond={summary.localSecond}
          snapshotMs={effectiveSnapshotMs}
          paused={paused || !isDomeVisible}
          isNight={isNightNow}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenCitySwitcher();
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#071622]/85 hover:bg-[#0E273B]/95 border border-white/15 text-[11px] font-medium text-slate-100 transition-colors cursor-pointer max-w-[66%] sm:max-w-[260px]"
          title={cityLabel}
        >
          <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
          <span className="truncate">{cityLabel}</span>
        </button>
      </div>

      {/* Calibrated Concentric Celestial Prayer Dial Fitted 1:1 Over Earth Horizon */}
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="relative z-10 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Inner precision horizon hair-arc framing the glowing Earth atmosphere */}
        <path
          d={`M ${horizonStartX} ${horizonStartY} A ${horizonRingR} ${horizonRingR} 0 0 1 ${horizonEndX} ${horizonEndY}`}
          fill="none"
          stroke="rgba(186, 230, 253, 0.34)"
          strokeWidth="1"
          strokeDasharray="1.5 5.5"
          strokeLinecap="round"
        />

        {/* 5-Prayer Calibrated Orbital Segment Track */}
        {dialSvgData.trackPaths.map((tp) => (
          <g key={`arc-${tp.key}`}>
            {tp.isActiveSeg && (
              <path
                d={tp.d}
                fill="none"
                stroke={tp.stroke}
                strokeWidth="6.5"
                strokeLinecap="round"
                opacity="0.20"
              />
            )}
            <path
              d={tp.d}
              fill="none"
              stroke={tp.stroke}
              strokeWidth={tp.strokeWidth}
              strokeLinecap="round"
              opacity={tp.opacity}
            />
          </g>
        ))}

        {/* 72 Calibrated Graduation Ticks (20-min orbital intervals across 24h cycle) */}
        {dialSvgData.tickLines.map((tl) => (
          <line
            key={tl.idx}
            x1={tl.x1}
            y1={tl.y1}
            x2={tl.x2}
            y2={tl.y2}
            stroke={tl.strokeColor}
            strokeWidth={tl.strokeW}
            strokeLinecap="round"
          />
        ))}

        {/* Exact Prayer Boundary Dividers & Unified Concentric Arc Labels */}
        {dialSvgData.labelNodes.map((ln) => (
          <g key={ln.key}>
            <line
              x1={ln.bx1}
              y1={ln.by1}
              x2={ln.bx2}
              y2={ln.by2}
              stroke={ln.color}
              strokeWidth="1.9"
              strokeLinecap="round"
              opacity="0.95"
            />
            <circle cx={ln.bx1} cy={ln.by1} r="2.1" fill={ln.color} />
            {ln.shifted && (
              <line
                x1={ln.ax1}
                y1={ln.ay1}
                x2={ln.ax2}
                y2={ln.ay2}
                stroke={ln.color}
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.48"
              />
            )}
            <text
              x={ln.lx}
              y={ln.ly}
              textAnchor="middle"
              dominantBaseline="central"
              fill={ln.isActiveSeg ? '#FEF08A' : 'rgba(226, 232, 240, 0.88)'}
              fontSize={ln.isActiveSeg ? '10.2' : '8.8'}
              fontWeight={ln.isActiveSeg ? '800' : '600'}
              letterSpacing={language === 'en' ? '0.025em' : '0em'}
            >
              {ln.shortLabel}
            </text>
          </g>
        ))}

        {/* Calibrated Live Solar-Cycle Reticle Needle */}
        <g>
          <line
            x1={pinX1}
            y1={pinY1}
            x2={pinX2}
            y2={pinY2}
            stroke="rgba(253, 230, 138, 0.30)"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <line
            x1={pinX1}
            y1={pinY1}
            x2={pinX2}
            y2={pinY2}
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle
            cx={pinX2}
            cy={pinY2}
            r="7.5"
            fill="rgba(253, 230, 138, 0.16)"
            stroke="rgba(253, 230, 138, 0.45)"
            strokeWidth="0.85"
          />
          <circle cx={pinX2} cy={pinY2} r="3.4" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.4" />
        </g>
      </svg>

      {/* Center Readout: Clean Unboxed Observatory Typography (Zero Pills) */}
      <div className="absolute inset-x-0 bottom-8 sm:bottom-9 z-20 flex flex-col items-center text-center px-4 pointer-events-none">
        <div className="flex items-center gap-1.5 mb-0.5 [text-shadow:0_1px_6px_rgba(0,0,0,0.95)]">
          <span
            className="text-xs sm:text-[13px] font-bold tracking-wide text-white"
            style={{ borderBottom: `1.5px solid ${activeAccent}` }}
          >
            {activeSeg.isObligatory
              ? activeName
              : isEn
              ? 'Sunrise / Duha'
              : isAr
              ? 'الشروق والضحى'
              : 'সূর্যোদয় ও চাশত'}
          </span>
          <span className="text-[10px] font-mono text-slate-300/85 tabular-nums">
            · {activeSeg.startTime}–{activeSeg.endTime}
          </span>
        </div>

        <PrayerCountdownText
          baseRemainingSeconds={summary.remainingSecondsInWindow}
          snapshotMs={effectiveSnapshotMs}
          language={language}
          paused={paused || !isDomeVisible}
          onWindowExpired={onWindowExpired}
        />
      </div>

      {/* Symmetrical Bottom Corner Anchors: Fajr (Dawn) & Maghrib (Dusk) */}
      <div className="absolute inset-x-0 bottom-2.5 z-20 flex items-end justify-between px-3.5 sm:px-5 text-white pointer-events-none">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 32 24" className="w-6 h-4.5 shrink-0" aria-hidden="true">
            <path d="M8 16.5 A8 8 0 0 1 24 16.5 Z" fill="#FDE047" />
            <path
              d="M16 3.5 V6.2 M8.2 7.5 L10.2 9.4 M23.8 7.5 L21.8 9.4 M3.8 14 H6.4 M25.6 14 H28.2"
              stroke="#FEF08A"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M4.5 18.5 H27.5 M8.5 21.5 H23.5"
              stroke="#BAE6FD"
              strokeWidth="1.45"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>
          <div className="leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.95)]">
            <span className="text-[10px] text-slate-300/90 font-medium block">
              {isEn ? 'Fajr' : isAr ? 'الفجر' : 'ফজর'}
            </span>
            <span className="text-[11px] sm:text-xs font-mono font-bold tabular-nums text-white whitespace-nowrap">
              {summary.fajrTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-right">
          <div className="leading-tight [text-shadow:0_1px_4px_rgba(0,0,0,0.95)]">
            <span className="text-[10px] text-slate-300/90 font-medium block">
              {isEn ? 'Maghrib' : isAr ? 'المغرب' : 'মাগরিব'}
            </span>
            <span className="text-[11px] sm:text-xs font-mono font-bold tabular-nums text-white whitespace-nowrap">
              {summary.maghribTime}
            </span>
          </div>
          <svg viewBox="0 0 32 24" className="w-6 h-4.5 shrink-0" aria-hidden="true">
            <path d="M8 16.5 A8 8 0 0 1 24 16.5 Z" fill="#FB923C" />
            <path
              d="M16 3.5 V6.2 M8.2 7.5 L10.2 9.4 M23.8 7.5 L21.8 9.4 M3.8 14 H6.4 M25.6 14 H28.2"
              stroke="#FDBA74"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M4.5 18.5 H27.5 M8.5 21.5 H23.5"
              stroke="#FDA4AF"
              strokeWidth="1.45"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>
        </div>
      </div>
    </div>
  );
});
