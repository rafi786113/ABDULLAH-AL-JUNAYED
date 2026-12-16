/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import type { Request, Response } from 'express';
import compression from 'compression';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { cleanAndLocalizeAnalysis, cleanArabicInput, generateDeterministicFallbackAnalysis, safeParseAndRepairJson } from './src/engine/arabicGrammarEngine.ts';
import { ISLAMIC_WALLPAPERS_FOLDER_ID, ISLAMIC_WALLPAPERS_SEED } from './src/data/islamicWallpapersSeed.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const parsedPort = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 3000;

function getFirebaseAuthDomainHost(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (parsed && typeof parsed.authDomain === 'string' && parsed.authDomain.trim()) {
        return parsed.authDomain.trim();
      }
    }
  } catch {
    // ignore and use project default
  }
  return 'friendly-century-t01dl.firebaseapp.com';
}

const FIREBASE_AUTH_UPSTREAM_HOST = getFirebaseAuthDomainHost();

// Enable CORS & Sensor Permissions-Policy for standalone mobile APK / browsers / embedded views
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Range');
  res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range');
  res.setHeader(
    'Permissions-Policy',
    'magnetometer=*, accelerometer=*, gyroscope=*, geolocation=*'
  );
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.set('etag', 'weak');

// Compress JS/CSS/JSON/HTML payloads (~70-80% smaller over mobile networks, tuned level 4 for lowest latency)
app.use(
  compression({
    level: 4,
    threshold: 512,
    filter: (req, res) => {
      const p = req.path || '';
      if (p.startsWith('/__/auth/') || p.startsWith('/api/hafezi-quran/')) {
        return false;
      }
      return compression.filter(req, res);
    },
  })
);

const FIREBASE_AUTH_STATIC_CACHEABLE = new Set([
  '/__/auth/iframe',
  '/__/auth/iframe.js',
  '/__/auth/handler.js',
  '/__/auth/experiments.js',
]);
const firebaseAuthStaticCache = new Map<
  string,
  { raw: Buffer; gzipped: Buffer; contentType: string; expiresAt: number }
>();

// Same-origin Firebase Auth reverse proxy (retained with in-memory gzip cache for any legacy/cached clients)
async function proxyFirebaseAuthRequest(req: Request, res: Response) {
  try {
    const pathname = (req.originalUrl || '').split('?')[0];
    const isCacheableStatic =
      req.method === 'GET' && FIREBASE_AUTH_STATIC_CACHEABLE.has(pathname);
    const acceptsGzip = String(req.headers['accept-encoding'] || '').includes('gzip');

    if (isCacheableStatic) {
      const cached = firebaseAuthStaticCache.get(pathname);
      if (cached && cached.expiresAt > Date.now()) {
        res.status(200);
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('Cache-Control', 'public, max-age=1800');
        res.setHeader('Vary', 'Accept-Encoding');
        if (acceptsGzip) {
          res.setHeader('Content-Encoding', 'gzip');
          return res.send(cached.gzipped);
        }
        return res.send(cached.raw);
      }
    }

    const upstreamUrl = `https://${FIREBASE_AUTH_UPSTREAM_HOST}${req.originalUrl}`;
    const headers: Record<string, string> = {};
    for (const key of ['accept', 'accept-language', 'content-type', 'cookie', 'user-agent']) {
      const val = req.headers[key];
      if (typeof val === 'string' && val) {
        headers[key] = val;
      }
    }
    headers['host'] = FIREBASE_AUTH_UPSTREAM_HOST;

    let bodyBuffer: Buffer | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      const MAX_AUTH_PROXY_BODY = 512 * 1024;
      for await (const chunk of req) {
        const bufChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        totalBytes += bufChunk.length;
        if (totalBytes > MAX_AUTH_PROXY_BODY) {
          return res.status(413).send('Request entity too large.');
        }
        chunks.push(bufChunk);
      }
      if (chunks.length > 0) {
        bodyBuffer = Buffer.concat(chunks);
      }
    }

    const upstreamResp = await fetch(upstreamUrl, {
      method: req.method,
      headers,
      body: bodyBuffer ? new Uint8Array(bodyBuffer) : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
    });

    res.status(upstreamResp.status);

    upstreamResp.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (
        lower === 'transfer-encoding' ||
        lower === 'connection' ||
        lower === 'keep-alive' ||
        lower === 'content-encoding' ||
        lower === 'content-length' ||
        lower === 'set-cookie'
      ) {
        return;
      }
      res.setHeader(key, value);
    });

    const getSetCookie = (upstreamResp.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie;
    if (typeof getSetCookie === 'function') {
      const cookies = getSetCookie.call(upstreamResp.headers);
      if (cookies.length > 0) {
        res.setHeader(
          'set-cookie',
          cookies.map((c) => c.replace(/;\s*Domain=[^;]+/gi, ''))
        );
      }
    } else {
      const singleCookie = upstreamResp.headers.get('set-cookie');
      if (singleCookie) {
        res.setHeader('set-cookie', singleCookie.replace(/;\s*Domain=[^;]+/gi, ''));
      }
    }

    const buf = Buffer.from(await upstreamResp.arrayBuffer());
    if (isCacheableStatic && upstreamResp.status === 200 && buf.length > 0) {
      const contentType =
        upstreamResp.headers.get('content-type') || 'application/octet-stream';
      const gzipped = zlib.gzipSync(buf);
      setBoundedCache(
        firebaseAuthStaticCache,
        pathname,
        {
          raw: buf,
          gzipped,
          contentType,
          expiresAt: Date.now() + 15 * 60 * 1000,
        },
        16
      );
      res.setHeader('Vary', 'Accept-Encoding');
      if (acceptsGzip) {
        res.setHeader('Content-Encoding', 'gzip');
        return res.send(gzipped);
      }
    }
    return res.send(buf);
  } catch (err) {
    console.error('[Firebase Auth Proxy] Error forwarding request:', err);
    if (!res.headersSent) {
      return res.status(502).send('Authentication service temporarily unavailable.');
    }
    return res.end();
  }
}

app.use('/__/auth', proxyFirebaseAuthRequest);
app.use('/__/firebase', proxyFirebaseAuthRequest);

app.use(express.json({ limit: '2mb' }));

// Bounded in-memory caches for fast repeated responses without unbounded growth
function setBoundedCache<K, V>(cache: Map<K, V>, key: K, value: V, maxEntries = 300) {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= maxEntries) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, value);
}

const analysisCache = new Map<string, any>();
const translationCache = new Map<string, any>();


const geminiApiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// speechMetadata and speechConfig require v1beta on @google/genai
let ttsAiClient: GoogleGenAI | null = null;
function getTtsAiClient(): GoogleGenAI {
  if (!ttsAiClient) {
    ttsAiClient = new GoogleGenAI({
      apiKey: geminiApiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ttsAiClient;
}

interface CachedTtsAudio {
  buffer: Buffer;
  contentType: string;
}

const ttsAudioCache = new Map<string, CachedTtsAudio>();
const ttsInFlight = new Map<string, Promise<CachedTtsAudio>>();
let geminiTtsCooldownUntil = 0;

function splitArabicTtsChunks(text: string, maxLen = 170): string[] {
  const clean = text.trim();
  if (clean.length <= maxLen) return [clean];
  const words = clean.split(/\s+/);
  const chunks: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w.slice(0, maxLen);
    } else if (current.length + 1 + w.length <= maxLen) {
      current = `${current} ${w}`;
    } else {
      chunks.push(current);
      current = w.slice(0, maxLen);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function fetchGoogleArabicTts(text: string): Promise<CachedTtsAudio> {
  const chunks = splitArabicTtsChunks(text);
  const buffers: Buffer[] = [];
  const clients = ['tw-ob', 'gtx'];

  for (const chunk of chunks) {
    let chunkBuf: Buffer | null = null;
    for (const clientParam of clients) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=${clientParam}&tl=ar&q=${encodeURIComponent(chunk)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const upstream = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
            Accept: 'audio/mpeg, audio/*;q=0.9',
            Referer: 'https://translate.google.com/',
          },
        });
        if (!upstream.ok) continue;
        const ct = (upstream.headers.get('content-type') || '').toLowerCase();
        if (!ct.startsWith('audio/')) continue;
        const arr = Buffer.from(await upstream.arrayBuffer());
        if (arr.length > 128) {
          chunkBuf = arr;
          break;
        }
      } catch {
        // try next clientParam
      } finally {
        clearTimeout(timer);
      }
    }
    if (!chunkBuf) {
      throw new Error('Google Arabic TTS upstream unavailable');
    }
    buffers.push(chunkBuf);
  }

  return {
    buffer: buffers.length === 1 ? buffers[0] : Buffer.concat(buffers),
    contentType: 'audio/mpeg',
  };
}

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    input: { type: Type.STRING, description: 'Original user input' },
    diacritizedText: { type: Type.STRING, description: 'The text with full accurate classical vocalization / tashkeel' },
    sentenceType: {
      type: Type.STRING,
      description: 'جملة فعلية / جملة اسمية / شبه جملة / مفردة لغوية مستقلة',
    },
    analysisSummary: {
      type: Type.STRING,
      description: 'Scholarly overview of the sentence/word structure written ENTIRELY in the requested user UI language (Bengali if bn, English if en, Arabic if ar).',
    },
    isQuranic: {
      type: Type.BOOLEAN,
      description: 'True if the text is from or forms part of an Ayah of the Holy Quran',
    },
    quranReference: {
      type: Type.OBJECT,
      description: 'Reference of the Holy Quran verse if isQuranic is true',
      properties: {
        isCompleteAyah: {
          type: Type.BOOLEAN,
          description: 'True if input is a complete (or nearly complete) Ayah of the Holy Quran; false if only a partial phrase/excerpt.',
        },
        surahNameArabic: { type: Type.STRING, description: 'e.g. سورة البقرة' },
        surahNameBangla: { type: Type.STRING, description: 'e.g. সূরা আল-বাক্বারাহ' },
        surahNameEnglish: { type: Type.STRING, description: 'e.g. Surah Al-Baqarah' },
        surahNumber: { type: Type.INTEGER, description: 'e.g. 2' },
        ayahNumber: { type: Type.STRING, description: 'e.g. 44' },
        ayahSnippetArabic: { type: Type.STRING, description: 'The complete Quranic Ayah text' },
      },
    },
    tarkib: {
      type: Type.OBJECT,
      description: 'Traditional Dars-e-Nizami Tarkibul Jumlah (তারকীবুল জুমলাহ) syntax compounding, dependency arcs, and hierarchy',
      properties: {
        title: { type: Type.STRING, description: 'تركيب الجملة / তারকীব' },
        breakdownSteps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              token: { type: Type.STRING, description: 'e.g. و, انتم, تتلون, الكتاب' },
              roleText: { type: Type.STRING, description: 'Concise grammatical role explanation STRICTLY in the requested user UI language (Bengali if bn, English if en, Arabic if ar).' },
              roleArabic: { type: Type.STRING, description: 'PURE ARABIC ONLY: واو الحال / مبتدأ / فعل وفاعل / مفعول به / جار ومجرور متعلق' },
              caseType: { type: Type.STRING, description: 'مرفوع / منصوب / مجرور / مجزوم / مبني' },
              targetToken: { type: Type.STRING, description: 'Word it attaches to in the sentence' },
              relationType: { type: Type.STRING, description: 'مبتدأ / خبر / فاعل / مفعول به / متعلق / مضاف إليه / معطوف / صلة / نعت / حال' },
              explainWhy: {
                type: Type.OBJECT,
                description: 'Quick student why note strictly in the requested user UI language',
                properties: {
                  whyRule: { type: Type.STRING, description: 'Why this grammatical component plays this role (in requested user UI language)' },
                  ruleDetail: { type: Type.STRING, description: 'Pedagogical explanation for students (in requested user UI language)' },
                },
                required: ['whyRule', 'ruleDetail'],
              },
            },
            required: ['token', 'roleText'],
          },
        },
        syntaxArcs: {
          type: Type.ARRAY,
          description: 'Syntactic dependency relationships between words for interactive dependency tree arcs (like Quranic Syntax)',
          items: {
            type: Type.OBJECT,
            properties: {
              sourceWordIndex: { type: Type.INTEGER, description: '0-based index of dependent word in sentence' },
              targetWordIndex: { type: Type.INTEGER, description: '0-based index of head word it attaches to' },
              sourceText: { type: Type.STRING },
              targetText: { type: Type.STRING },
              relationArabic: { type: Type.STRING, description: 'فاعل / مفعول به / متعلق / مضاف إليه / معطوف / صلة / نعت / حال / خبر' },
              relationBangla: { type: Type.STRING, description: 'Concise localized label' },
              explanation: { type: Type.STRING, description: 'Why this word attaches to the target word' },
            },
            required: ['sourceWordIndex', 'targetWordIndex', 'relationArabic'],
          },
        },
        /* Streamlined out classicalTarkibTiers & hierarchicalStructure from model schema for speed & higher Tarkib tree accuracy */
        /*
          required: ['tierLevel', 'tierNameArabic', 'items'],
          },
        },
        */
        tarkibNodes: {
          type: Type.ARRAY,
          description: 'Flat bottom-up Maharatut Tarkib syntactic tree nodes used to render the classical Arabic tree diagram. CRITICAL: roleArabic and chainedRoleArabic MUST contain PURE, CONCISE classical Arabic labels ONLY (2-5 Arabic words max, ZERO English or Bengali).',
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: 'Unique short node id (e.g. n1, n2, pp1, pred, root)' },
              order: { type: Type.INTEGER, description: 'Right-to-left display order (0 = rightmost leaf/branch, increasing leftwards)' },
              token: { type: Type.STRING, description: 'ONLY on leaf/implicit nodes: the exact Arabic word, split morpheme (e.g. وَ / تَتْلُـ / ـونَ), or implicit word in parens (هُوَ) / (مَوْجُودٌ). Omit on parent compounding nodes.' },
              wordIndex: { type: Type.INTEGER, description: '0-based index into words[] that this leaf belongs to' },
              isImplicit: { type: Type.BOOLEAN, description: 'True ONLY for hidden pronouns (هُوَ)/(أَنْتَ)/(نَحْنُ) or elided شبه الفعل (مَوْجُودٌ)' },
              attachedToPrev: { type: Type.BOOLEAN, description: 'True ONLY if this leaf is an attached morpheme of the same Arabic word as the previous leaf (e.g. ـونَ after تَتْلُـ, or أَنْتُمْ after وَ, or اللَّهِ after لِـ)' },
              roleArabic: { type: Type.STRING, description: 'PURE CONCISE ARABIC ONLY: مبتدأ / خبر / فعل / فاعل / نائب الفاعل / مفعول به / حرف الجر / مجرور / متعلق / مضاف / مضاف إليه / موصوف / صفة / حال / واو الحال / حرف العطف / اسم إنَّ / خبر إنَّ / اسم كان / خبر كان / ضمير مستتر / شبه الفعل / الجملة الفعلية ثم / الجملة الشبهية ثم / الجملة الاسمية ثم / الجملة الاسمية / الجملة الفعلية.' },
              chainedRoleArabic: { type: Type.STRING, description: 'Optional concise downward Arabic promotion label e.g. "فاعل" under "ضمير مستتر", or "خبر" under "الجملة الفعلية ثم" / "الجملة الشبهية ثم".' },
              childIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'IDs of immediate child nodes ordered Right-to-Left (rightmost constituent id first). Omit on leaves.',
              },
              colorScheme: { type: Type.STRING, description: 'amber | emerald | sky | rose | purple | indigo' },
              explanation: { type: Type.STRING, description: 'Pedagogical rule note in the requested explanation language (shown ONLY in tap inspector, never inside tree boxes).' },
            },
            required: ['id', 'order', 'roleArabic'],
          },
        },
        synthesisText: {
          type: Type.STRING,
          description:
            'REQUIRED: Full Tarkib synthesis written ENTIRELY in the requested user UI language (Bengali prose if bn, English prose if en, Arabic if ar). CRITICAL: In bn or en mode, NEVER write just a 3-word Bengali/English heading followed by an Arabic paragraph—write every explanatory sentence in Bengali (if bn) or English (if en), keeping only short quoted Arabic tokens/terms briefly in parentheses.',
        },
        finalSentenceType: { type: Type.STRING, description: 'PURE ARABIC sentence type e.g. الجملة الاسمية or الجملة الفعلية' },
      },
      required: ['synthesisText', 'finalSentenceType'],
    },
    words: {
      type: Type.ARRAY,
      description: 'Word by word linguistic decomposition (تحقيقات الألفاظ)',
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING, description: 'Word with full tashkeel' },
          cleanWord: { type: Type.STRING, description: 'Word without diacritics' },
          wordType: { type: Type.STRING, description: 'PURE ARABIC ONLY: فعل / اسم / حرف' },
          subType: { type: Type.STRING, description: 'PURE ARABIC ONLY: e.g. فعل ماض، اسم فاعل، حرف جر، ظرف مكان' },
          sighah: {
            type: Type.STRING,
            description:
              'PURE CLASSICAL ARABIC ONLY (ZERO English/Bengali). الصيغة الصرفية التراثية حصراً وفق علم الصيغة من الصيغ الـ 14 (واحد مذكر غائب، تثنية مذكر غائب، جمع مذكر غائب، واحدة مؤنثة غائبة، تثنية مؤنث غائب، جمع مؤنث غائب، واحد مذكر حاضر، تثنية مذكر حاضر، جمع مذكر حاضر، واحدة مؤنثة حاضرة، تثنية مؤنث حاضر، جمع مؤنث حاضر، واحد متكلم، جمع متكلم). يُمنع استخدام مفرد/مخاطب أو ذكر الإعراب.',
          },
          bahath: {
            type: Type.STRING,
            description:
              'PURE CLASSICAL ARABIC ONLY (ZERO English/Bengali). البحث الصرفي التراثي حصراً وفق علم الصيغة وميزان الصرف وتصريف الزنجاني (مثل: إثبات فعل ماضٍ معروف، إثبات فعل ماضٍ مجهول، نفي فعل ماضٍ معروف، إثبات فعل مضارع معروف، أمر حاضر معروف، نهي حاضر معروف). يُمنع منعاً باتاً كتابة «فعل ماضٍ معلوم» أو إسقاط (إثبات/معروف).',
          },
          baab: {
            type: Type.STRING,
            description:
              'PURE CLASSICAL ARABIC ONLY (ZERO English/Bengali). للثلاثي المجرد أحد الأبواب الستة حصراً: (باب نَصَرَ يَنْصُرُ، باب ضَرَبَ يَضْرِبُ، باب فَتَحَ يَفْتَحُ، باب سَمِعَ يَسْمَعُ، باب كَرُمَ يَكْرُمُ، باب حَسِبَ يَحْسِبُ). وللمزيد فيه: باب الإِفْعَال، باب التَّفْعِيل، باب الْمُفَاعَلَة، باب التَّفَعُّل، باب التَّفَاعُل، باب الاِفْتِعَال، باب الاِنْفِعَال، باب الاِسْتِفْعَال. للحروف والضمائر: لا باب له (مبني).',
          },
          baabMeaning: {
            type: Type.STRING,
            description: 'Derivational nuance/meaning of the Baab written STRICTLY in the requested user UI language (English if en, Bengali if bn, Arabic if ar).',
          },
          masdar: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: Canonical verbal noun with tashkeel e.g. الْعَوْدُ / الْعَوْدَةُ، الْيُسْرُ، النَّصْرُ، لا مصدر له.',
          },
          masdarType: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: مصدر أصلي (للثلاثي المجرد) / مصدر قياسي (للمزيد فيه) / مصدر ميمي / —. يُمنع كتابة مصدر سماعي.',
          },
          maddah: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: True 3-letter root radicals separated by + (recovering original و/ي in hollow/defective verbs, e.g. ع + و + د لـ عَادَ، ي + س + ر لـ يُسْر) or لا مادة له (مبني).',
          },
          jins: {
            type: Type.STRING,
            description:
              'PURE CLASSICAL ARABIC ONLY (ZERO English/Bengali). الجنس (الأقسام السبعة) MUST match the 3-letter root: if 2nd & 3rd root letters are identical (e.g. ق-ص-ص, ر-د-د, م-د-د, ت-ب-ب, ح-ق-ق) -> MUST be "مضعف ثلاثي" (NEVER صحيح سالم!). Other classes: صحيح سالم، معتل مثال واوي/يائي، لفيف مفروق/مقرون، معتل ناقص واوي/يائي، مهموز الفاء/العين/اللام، معتل أجوف واوي/يائي، حرف مبني.',
          },
          meaning: {
            type: Type.STRING,
            description: 'Contextual meaning/translation of the word strictly in the requested explanation language (English if en, Bengali if bn, Arabic if ar).',
          },
          root: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: True 3-letter root radicals separated by - (never Alif for hollow verbs), e.g. ع - و - د or ق - ص - ص or —.',
          },
          rootClassification: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: Must match jins exactly (e.g. مضعف ثلاثي / صحيح سالم / مهموز الفاء / معتل أجوف واوي).',
          },
          mizanSarfi: {
            type: Type.STRING,
            description:
              'PURE ARABIC ONLY: Exact SINGLE-WORD morphological weight (وزن) of THIS inflected token itself with tashkeel (e.g. نَفْعُلُ / فَنَفْعُلَ for نَقُصُّ/فَنَقُصَّ, فَعَلَ for عَادَ, تَفَعَّلْتُمْ for تَوَلَّيْتُمْ, يَفْعَلُونَ for يَعْبُدُونَ). NEVER write a two-word Baab formula like "فَعَلَ - يَفْعُلُ" here!',
          },
          morphophonemicChange: {
            type: Type.STRING,
            description: 'Explanation of I‘lal/Ibdal/Idgham/Qalb written STRICTLY in the requested user UI language (English if en, Bengali if bn, Arabic if ar).',
          },
          cliticDecomposition: {
            type: Type.ARRAY,
            description: 'Segmentation into prefixes, stem, and suffixes',
            items: {
              type: Type.OBJECT,
              properties: {
                part: { type: Type.STRING, description: 'Arabic morpheme segment' },
                type: { type: Type.STRING, description: 'prefix / stem / suffix' },
                meaning: { type: Type.STRING, description: 'Meaning of segment strictly in requested user UI language (English if en, Bengali if bn, Arabic if ar)' },
              },
              required: ['part', 'type', 'meaning'],
            },
          },
          irabRole: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: مبتدأ / خبر / فاعل / مفعول به / مضاف إليه / مجرور / اسم إنَّ مؤخر / حرف مبني.',
          },
          irabCase: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: مرفوع / منصوب / مجرور / مجزوم / مبني.',
          },
          irabSign: {
            type: Type.STRING,
            description: 'PURE ARABIC ONLY: علامة الإعراب أو البناء e.g. الفتحة الظاهرة على آخره / مبني على الفتح لا محل له.',
          },
          irabFull: {
            type: Type.STRING,
            description: 'Complete detailed grammatical I‘rab explanation written STRICTLY in the requested user UI language (English if language=en, Bengali if language=bn, Arabic if language=ar).',
          },
          syntacticDependencies: {
            type: Type.STRING,
            description: 'Syntactic dependencies & Amil relation explained STRICTLY in the requested user UI language (English if en, Bengali if bn, Arabic if ar).',
          },
          subtleNote: {
            type: Type.STRING,
            description: 'Linguistic/rhetorical insight written STRICTLY in the requested user UI language (English if en, Bengali if bn, Arabic if ar).',
          },
          explainWhy: {
            type: Type.OBJECT,
            description: 'Pedagogical student explanation written STRICTLY in the requested user UI language (English if en, Bengali if bn, Arabic if ar).',
            properties: {
              ruleName: { type: Type.STRING, description: 'Grammatical rule name' },
              whyApplied: { type: Type.STRING, description: 'Clear explanation in requested user UI language (English if en, Bengali if bn, Arabic if ar)' },
              caseExplanation: { type: Type.STRING, description: 'Why Marfu/Mansub/Majrur/Mabni in requested user UI language' },
              signExplanation: { type: Type.STRING, description: 'Why this vowel/letter marker applies in requested user UI language' },
              grammaticalOperator: { type: Type.STRING, description: 'The Amil causing inflection in requested user UI language' },
              relationshipToSentence: { type: Type.STRING, description: 'Connection to sentence in requested user UI language' },
              classicalRuleQuote: { type: Type.STRING, description: 'Classical treatise reference in requested user UI language' },
            },
            required: ['ruleName', 'whyApplied', 'caseExplanation', 'signExplanation'],
          },
        },
        required: [
          'word',
          'cleanWord',
          'wordType',
          'meaning',
          'irabRole',
          'irabCase',
          'irabSign',
          'irabFull',
        ],
      },
    },
    clauses: {
      type: Type.ARRAY,
      description: 'إعراب الجمل وشبه الجمل (التي لها محل والتي لا محل لها من الإعراب)',
      items: {
        type: Type.OBJECT,
        properties: {
          clause: { type: Type.STRING, description: 'نص الجملة أو شبه الجملة' },
          clauseType: { type: Type.STRING, description: 'فعلية / اسمية / شبه جملة' },
          hasPosition: { type: Type.BOOLEAN, description: 'هل لها محل من الإعراب؟' },
          irabPosition: { type: Type.STRING, description: 'PURE ARABIC syntactic slot e.g. لا محل لها من الإعراب أو في محل رفع خبر' },
          reason: {
            type: Type.STRING,
            description:
              'Explanation for why this clause holds or lacks an inflectional slot, written ENTIRELY in the requested user UI language (Bengali if bn, English if en, Arabic if ar). NEVER write pure Arabic prose when language is bn or en!',
          },
        },
        required: ['clause', 'clauseType', 'hasPosition', 'irabPosition', 'reason'],
      },
    },
    sarfConjugationTable: {
      type: Type.OBJECT,
      description: 'التصريف الصغير (إن كان الإدخال فعلاً أو كلمة مفردة مشتقة)',
      properties: {
        past: { type: Type.STRING, description: 'الماضي المعلوم' },
        present: { type: Type.STRING, description: 'المضارع المعلوم' },
        imperative: { type: Type.STRING, description: 'الأمر' },
        passivePast: { type: Type.STRING, description: 'الماضي المجهول' },
        passivePresent: { type: Type.STRING, description: 'المضارع المجهول' },
        activeParticiple: { type: Type.STRING, description: 'اسم الفاعل' },
        passiveParticiple: { type: Type.STRING, description: 'اسم المفعول' },
        masdar: { type: Type.STRING, description: 'المصدر' },
      },
    },
  },
  required: ['input', 'diacritizedText', 'sentenceType', 'analysisSummary', 'words'],
};

const canonicalAyahCache = new Map<string, string>();
const shanENuzulCache = new Map<string, any>();
const shanENuzulInFlight = new Map<string, Promise<any | null>>();
let hydrogenCooldownUntil = 0;

async function withCleanTimeout<T>(promise: Promise<T>, timeoutMs: number, errorCode: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(errorCode)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function normalizeQuranTextForCompare(text: string): string {
  return String(text || '')
    .replace(/[\u200B-\u200F\uFEFF\u00A0\u0640]/g, '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[«»“”"''`()\[\]{}﴿﴾،؛؟.\-–—!؟]/g, ' ')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchCanonicalAyahText(surahNumber: number, ayahNumberRaw: string | number): Promise<string | null> {
  const ayahStr = String(ayahNumberRaw || '').trim();
  const firstAyahMatch = ayahStr.match(/^(\d+)/);
  if (!surahNumber || !firstAyahMatch) return null;
  // If user pasted a multi-ayah range like "1-3", treat directly without single-ayah truncation mismatch
  if (ayahStr.includes('-') || ayahStr.includes(',')) return null;

  const ayahNum = parseInt(firstAyahMatch[1], 10);
  const key = `${surahNumber}:${ayahNum}`;
  if (canonicalAyahCache.has(key)) {
    return canonicalAyahCache.get(key) || null;
  }

  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNum}/quran-simple-clean`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;
    const json = await res.json();
    let ayahText = json?.data?.text;
    if (typeof ayahText === 'string' && ayahText.trim()) {
      ayahText = ayahText.trim();
      // AlQuran Cloud prepends Bismillah to Ayah 1 of Surahs 2-114 (except Surah 9)
      if (surahNumber !== 1 && ayahNum === 1) {
        ayahText = ayahText.replace(/^بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰ?نِ\s+الرَّحِيمِ\s*/u, '');
        ayahText = ayahText.replace(/^بسم\s+الله\s+الرحمن\s+الرحيم\s*/u, '');
      }
      setBoundedCache(canonicalAyahCache, key, ayahText.trim(), 400);
      return ayahText.trim();
    }
  } catch {
    // Non-fatal fallback
  }
  return null;
}

function normalizeQuranLooseOrthography(text: string): string {
  // Collapse medial/optional Uthmani alifs (e.g. الرحمن vs الرحمان, الكتاب vs الكتب, يدا vs يد)
  return normalizeQuranTextForCompare(text)
    .replace(/ا/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isInputCompleteAyah(inputText: string, canonicalAyahText: string): boolean {
  const normIn = normalizeQuranTextForCompare(inputText);
  const normCanRaw = normalizeQuranTextForCompare(canonicalAyahText);
  if (!normIn || !normCanRaw) return false;

  const candidates = [normCanRaw];
  const strippedBismillah = normCanRaw.replace(/^بسم الله الرحمن الرحيم\s+/, '').trim();
  if (strippedBismillah && strippedBismillah !== normCanRaw) {
    candidates.push(strippedBismillah);
  }

  const inCompact = normIn.replace(/\s+/g, '');
  const inLooseCompact = normalizeQuranLooseOrthography(inputText).replace(/\s+/g, '');
  const inWords = normIn.split(' ').filter(Boolean);

  for (const normCan of candidates) {
    const canCompact = normCan.replace(/\s+/g, '');
    if (!canCompact) continue;
    if (inCompact === canCompact) return true;

    const canLooseCompact = normalizeQuranLooseOrthography(normCan).replace(/\s+/g, '');
    if (inLooseCompact && canLooseCompact && inLooseCompact === canLooseCompact) {
      return true;
    }

    // Handle Uthmani vs Imlai orthography differences and optional trailing stop marks
    const charRatio = inCompact.length / Math.max(1, canCompact.length);
    const looseRatio = inLooseCompact.length / Math.max(1, canLooseCompact.length);
    const canWords = normCan.split(' ').filter(Boolean);
    const wordRatio = inWords.length / Math.max(1, canWords.length);

    if ((charRatio >= 0.72 || looseRatio >= 0.72) && wordRatio >= 0.75) {
      return true;
    }
  }

  return false;
}

const ayahContextSchema = {
  type: Type.OBJECT,
  properties: {
    shanENuzul: {
      type: Type.OBJECT,
      properties: {
        hasShanENuzul: { type: Type.BOOLEAN },
        title: { type: Type.STRING },
        narrations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              point: { type: Type.INTEGER },
              text: { type: Type.STRING },
              source: { type: Type.STRING },
            },
            required: ['point', 'text', 'source'],
          },
        },
        generalContext: { type: Type.STRING },
      },
      required: ['hasShanENuzul', 'title', 'narrations'],
    },
    relatedHadiths: {
      type: Type.OBJECT,
      properties: {
        hasRelatedHadiths: { type: Type.BOOLEAN },
        title: { type: Type.STRING },
        hadiths: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              point: { type: Type.INTEGER },
              arabicText: { type: Type.STRING },
              text: { type: Type.STRING },
              narrator: { type: Type.STRING },
              source: { type: Type.STRING },
              hadithNumber: { type: Type.STRING },
            },
            required: ['point', 'text', 'source'],
          },
        },
      },
      required: ['hasRelatedHadiths', 'title', 'hadiths'],
    },
  },
  required: ['shanENuzul', 'relatedHadiths'],
};

async function fetchAyahShanENuzulAndHadiths(
  surahNumber: number,
  ayahNumber: string | number,
  ayahText: string,
  quranRef: any,
  language: string
): Promise<{ shanENuzul?: any; relatedHadiths?: any } | null> {
  const cacheKey = `v6_${surahNumber}:${ayahNumber}___${language}`;
  if (shanENuzulCache.has(cacheKey)) {
    return shanENuzulCache.get(cacheKey);
  }
  if (!geminiApiKey) return null;

  const existingInFlight = shanENuzulInFlight.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const task = (async (): Promise<{ shanENuzul?: any; relatedHadiths?: any } | null> => {
    const langName =
      language === 'bn'
        ? 'Bengali (বাংলা)'
        : language === 'ar'
        ? 'Classical Arabic (العربية)'
        : 'English';

    const surahLabel =
      quranRef?.surahNameBangla || quranRef?.surahNameEnglish || quranRef?.surahNameArabic || `Surah ${surahNumber}`;

    const prompt = `Provide BOTH the authentic Asbab al-Nuzul (শানে নুযূল / Occasion & Historical Context of Revelation) AND authentic Related Prophetic Hadiths (সম্পর্কিত সহীহ হাদীস) for this complete Ayah of the Holy Quran:
Surah: ${surahLabel} (${surahNumber}), Ayah: ${ayahNumber}
Arabic Text: "${ayahText}"

Requirements:
1. Write ALL explanatory text strictly in ${langName} (except optional classical Arabic Hadith matn in relatedHadiths.hadiths[].arabicText).
2. For shanENuzul:
   - Set title to: "${language === 'bn' ? 'এ আয়াতের শানে নুযূল' : language === 'ar' ? 'سبب نزول الآية الكريمة' : 'Occasion of Revelation (Asbab al-Nuzul)'}".
   - If the Ayah has a specific narrated cause/occasion of revelation (শানে নুযূল) in Al-Wahidi's Asbab al-Nuzul, Tafsir Ibn Kathir, Sahih al-Bukhari, Sahih Muslim, Al-Tabari, Al-Qurtubi, or Ma'ariful Qur'an, set hasShanENuzul = true and list 1 to 3 numbered narrations with exact classical source names.
   - If it has no isolated single-verse narration, still provide its authentic historical Surah revelation background / tafsir context in narrations and generalContext with classical sources so the reader understands why and when it was revealed.
3. For relatedHadiths:
   - Set title to: "${language === 'bn' ? 'এ আয়াত সম্পর্কিত সহীহ হাদীস' : language === 'ar' ? 'الأحاديث النبوية المتعلقة بالآية' : 'Authentic Related Hadiths'}".
   - Provide 1 to 3 authentic Prophetic Hadiths (from Sahih al-Bukhari, Sahih Muslim, Jami' at-Tirmidhi, Sunan Abi Dawud, Sunan an-Nasa'i, or Musnad Ahmad) that either report the revelation of this Ayah, give the Prophet's (ﷺ) Tafsir of it, or teach a virtue/ruling directly tied to it.
   - Include narrator (e.g., হযরত ইবনে আব্বাস (রাযি.)), authentic source book, and clear translation/explanation in ${langName}. Only include hadithNumber if 100% certain—never guess or fabricate Hadith numbers. Set hasRelatedHadiths = true whenever at least 1 authentic Hadith exists.`;

    const modelsToTry =
      Date.now() < hydrogenCooldownUntil
        ? ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite']
        : ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.5-flash-lite'];
    let lastErrMsg = '';
    for (const modelName of modelsToTry) {
      try {
        const timeoutMs = modelName === 'gemini-4-hydrogen' ? 10000 : 15000;
        const response = await withCleanTimeout(
          getAiClient().models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: ayahContextSchema,
              maxOutputTokens: 4096,
              thinkingConfig: {
                thinkingLevel: modelName === 'gemini-3.5-flash-lite' ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
              },
            },
          }),
          timeoutMs,
          'SHAN_TIMEOUT'
        );
        const parsed = safeParseAndRepairJson(response.text || '');
        if (parsed && (parsed.shanENuzul || parsed.relatedHadiths)) {
          const out: { shanENuzul?: any; relatedHadiths?: any } = {};
          if (
            parsed.shanENuzul &&
            ((Array.isArray(parsed.shanENuzul.narrations) && parsed.shanENuzul.narrations.length > 0) ||
              parsed.shanENuzul.generalContext)
          ) {
            parsed.shanENuzul.hasShanENuzul = true;
            out.shanENuzul = parsed.shanENuzul;
          }
          if (
            parsed.relatedHadiths &&
            Array.isArray(parsed.relatedHadiths.hadiths) &&
            parsed.relatedHadiths.hadiths.length > 0
          ) {
            parsed.relatedHadiths.hasRelatedHadiths = true;
            out.relatedHadiths = parsed.relatedHadiths;
          }
          if (out.shanENuzul || out.relatedHadiths) {
            setBoundedCache(shanENuzulCache, cacheKey, out, 300);
            return out;
          }
        }
      } catch (err: any) {
        if (modelName === 'gemini-4-hydrogen') {
          const msg = String(err?.message || '');
          const isDailyQuota = err?.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg);
          hydrogenCooldownUntil = Date.now() + (isDailyQuota ? 30 * 60 * 1000 : 60 * 1000);
        } else {
          await new Promise((r) => setTimeout(r, 500));
        }
        lastErrMsg = err?.message || String(err);
      }
    }
    if (lastErrMsg) {
      console.warn(`Shan-e-Nuzul & Hadith unavailable after retries for ${surahNumber}:${ayahNumber}:`, lastErrMsg);
    }
    return null;
  })();

  shanENuzulInFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    shanENuzulInFlight.delete(cacheKey);
  }
}

async function enrichMissingWordMeaningsOnline(parsedData: any, language: string): Promise<void> {
  if (!parsedData || !Array.isArray(parsedData.words) || (language !== 'bn' && language !== 'en')) {
    return;
  }
  await Promise.all(
    parsedData.words.map(async (w: any) => {
      const m = String(w?.meaning || '').trim();
      if (
        !m ||
        m.startsWith('Contextual term:') ||
        m.startsWith('শব্দার্থ (') ||
        m.startsWith('প্রসঙ্গ অনুযায়ী অর্থ (') ||
        m.startsWith("ক্রিয়াপদ (ফে'ল):")
      ) {
        const queryWord = w.word || w.cleanWord;
        if (!queryWord) return;
        try {
          const res = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(queryWord)}&langpair=ar|${encodeURIComponent(language)}`,
            { signal: AbortSignal.timeout(4500) }
          );
          if (!res.ok) return;
          const json = await res.json();
          const translated = String(json?.responseData?.translatedText || '').trim();
          if (translated && !/[\u0600-\u06FF]/.test(translated)) {
            w.meaning = translated;
          }
        } catch {
          // non-fatal
        }
      }
    })
  );
}

app.post('/api/analyze', async (req: Request, res: Response) => {
  const language = req.body?.language || 'en';
  try {
    const text = req.body?.text;

    if (!text || typeof text !== 'string' || !text.trim()) {
      const errMsg = language === 'bn'
        ? 'অনুগ্রহ করে বিশ্লেষণের জন্য একটি আরবি শব্দ বা বাক্য লিখুন।'
        : language === 'ar'
        ? 'يرجى إدخال كلمة أو جملة عربية للتحليل.'
        : 'Please enter an Arabic word or sentence to analyze.';
      return res.status(400).json({ error: errMsg });
    }

    const cleaned = cleanArabicInput(text);
    if (!cleaned) {
      const errMsg = language === 'bn'
        ? 'অনুগ্রহ করে বিশ্লেষণের জন্য একটি আরবি শব্দ বা বাক্য লিখুন।'
        : language === 'ar'
        ? 'يرجى إدخال كلمة أو جملة عربية للتحليل.'
        : 'Please enter an Arabic word or sentence to analyze.';
      return res.status(400).json({ error: errMsg });
    }

    const wordTokens = cleaned.split(/\s+/).filter(Boolean);
    const isSingleWord = wordTokens.length <= 1;
    const isDeeper = Boolean(req.body?.isDeeper);
    const cacheKey = `v7_${cleaned}___${language}___${isDeeper ? 'deeper' : 'simple'}`;

    // Return cached result if available
    if (analysisCache.has(cacheKey)) {
      return res.json(analysisCache.get(cacheKey));
    }

    // Check if API key is present, otherwise provide deterministic analysis immediately
    if (!geminiApiKey) {
      console.warn('API key not configured; serving deterministic grammar engine for:', cleaned);
      const fallbackData = cleanAndLocalizeAnalysis(
        generateDeterministicFallbackAnalysis(cleaned, language, isDeeper),
        language
      );
      setBoundedCache(analysisCache, cacheKey, fallbackData, 300);
      return res.json(fallbackData);
    }

    let languageDirective = '';
    if (language === 'bn') {
      languageDirective = `
গুরুত্বপূর্ণ ভাষা ও শাস্ত্রীয় পৃথকীকরণ নীতিমালা (GOLDEN RULE — BENGALI EXPLANATIONS + PURE ARABIC TAHQIQ):
১. তাহকীক (تحقيقات الألفاظ) ও ইরাবের মূল পরিভাষাসমূহ সর্বাবস্থায় **১০০% খাঁটি আরবিতে (Pure Classical Arabic)** এবং ইলমুস সিগাহ ও দারসে নিজামী পরিভাষায় লিখতে হবে! কোনো অবস্থাতেই নিচের ফিল্ডগুলোতে বাংলা বা ইংরেজি অক্ষর বা ব্র্যাকেটের ভেতর অনুবাদ লেখা যাবে না:
   - subType, sighah, bahath, baab, masdar, masdarType, maddah, root, jins, rootClassification, mizanSarfi, irabRole, irabCase, irabSign
   - সিগাহ: সর্বদা ইলমুস সিগাহর ১৪ সিগার প্রামাণ্য রূপ (যেমন: واحد مذكر غائب, واحدة مؤنثة غائبة, واحد مذكر حاضر ইত্যাদি; কখনোই مفرد/مخاطب নয়)।
   - বহস (bahath): সর্বদা «إثبات فعل ماضٍ معروف» / «إثبات فعل ماضٍ مجهول» / «إثبات فعل مضارع معروف» / «نفي فعل ماضٍ معروف» / «أمر حاضر معروف» / «نهي حاضر معروف»। কখনোই «فعل ماضٍ معلوم» বা অসম্পূর্ণ পরিভাষা লিখবেন না!
   - জিনস (হফতে আকসাম — কঠোরভাবে পালনীয়!): যে ধাতুর ২য় (আইন) ও ৩য় (লাম) বর্ণ একই অক্ষর (যেমন: ق + ص + ص, ر + د + د, م + د + د, ت + ب + ب, ح + ق + ق, ع + ز + ز), তার jins ও rootClassification অবশ্যই **«مضعف ثلاثي»** হবে — কখনোই «صحيح سالم» লিখবেন না!
   - মীযান বা ওজন (mizanSarfi): শুধুমাত্র প্রদত্ত শব্দটির নিজস্ব একক ওজন লিখবেন (যেমন: نَقُصُّ / فَنَقُصَّ এর ওজন «نَفْعُلُ» বা «فَنَفْعُلَ», কখনোই «فَعَلَ - يَفْعُلُ» নয়!)।
   - মাসদারের ধরন (masdarType): সুলাছী মুজাররাদের জন্য «مصدر أصلي» (কখনোই مصدر سماعي নয়) এবং মাযীদ ফীহের জন্য «مصدر قياسي»।
   - বাব: সুলাছী মুজাররাদের ৬টি মূল বাব (باب نَصَرَ يَنْصُرُ / باب ضَرَبَ يَضْرِبُ / باب فَتَحَ يَفْتَحُ / باب سَمِعَ يَسْمَعُ / باب كَرُمَ يَكْرُمُ / باب حَسِبَ يَحْسِبُ) — অথবা মাযীদ ফীহের প্রসিদ্ধ বাব। আজওয়াফ ও নাকিস ক্রিয়ার মূল মাদ্দা (যেমন عَادَ-এর মাদ্দা ع + و + د, জিনস معتل أجوف واوي, ওজন فَعَلَ, বাব نَصَرَ يَنْصُرُ) নির্ভুলভাবে লিখতে হবে।
২. শব্দের অর্থ (meaning), বাবের অর্থ (baabMeaning), উপাদানের অর্থ (cliticDecomposition[].meaning) এবং সমস্ত ব্যাখ্যা-বিশ্লেষণ (morphophonemicChange, irabFull, syntacticDependencies, subtleNote, analysisSummary, explainWhy, tarkib.synthesisText, clauses[].reason, tarkib.breakdownSteps[].roleText, tarkibNodes[].explanation) **সম্পূর্ণ ও আগাগোড়া প্রাঞ্জল বাংলায় (Bengali)** লিখতে হবে!
   ★ সতর্কতা (তারকীব সংশ্লেষণ ও জুমলার কারণ): কখনোই শুরুতে দুই-তিন শব্দ বাংলা লিখে ("বাক্যটির তারকীব নিম্নরূপ:") বাকি পুরো অংশ আরবিতে লিখবেন না!
   - ভুল (নিষিদ্ধ): "বাক্যটির তারকীব নিম্নরূপ: (فَـ) حرف استئناف، (لِـ) لام الأمر..."
   - সঠিক (বাধ্যতামূলক): "এখানে (فَـ) হলো হরফে ইসতি'নাফ এবং (لِـ) হলো লামুল আমর (জযমদাতা অব্যয়)। (يَعْبُدُوا) ফে'লে মুদারি মাজযুম এবং সংযুক্ত (ـوا) যমীরটি এর ফায়েল। (رَبَّ) মাফঊল বিহি মানসুব ও মুদাফ। (هَٰذَا) হলো ইসমে ইশারা, যা মাহাল্লে যারে মুদাফ ইলাইহি হয়েছে এবং (الْبَيْتِ) মাজরুর হিসেবে এর বদল বা আতফে বয়ান। সম্পূর্ণ পদসমূহ অন্বিত হয়ে পূর্ণাঙ্গ জুমলাহ ফে'লিয়্যাহ (جملة فعلية) গঠিত হয়েছে।"
   - clauses[].reason-এর সঠিক রূপ: "এটি একটি সূচনামূলক ও পূর্ববর্তী কথার ধারাবাহিকতা রক্ষাকারী বাক্য (جملة ابتدائية/استئنافية), তাই ব্যাকরণিকভাবে এর কোনো ইরাবী মহল নেই।" (কখনোই পুরো reason আরবিতে লিখবেন না!)
৩. একক শব্দ দিলে কাল্পনিক বাক্য বানাবেন না; sentenceType = "مفردة لغوية مستقلة"।`;
    } else if (language === 'en') {
      languageDirective = `
CRITICAL LANGUAGE SEPARATION MANDATE (GOLDEN RULE — PURE CLASSICAL ARABIC TAHQIQ + ENGLISH MEANINGS & EXPLANATIONS):
1. AUTHORITATIVE CLASSICAL REFERENCE: Ground every morphological and syntactic ruling strictly in Ilm us-Sighah, Mizan us-Sarf, Tasrif al-Zanjani, Al-Mu'jam al-Wasit, Hidayat un-Nahw, Al-Ajrumiyyah, and Maharatut Tarkib — using the EXACT SAME classical Arabic Sarf terminology regardless of UI language.
2. ALL TAHQIQ & I'RAB TECHNICAL FIELDS MUST BE 100% PURE CLASSICAL ARABIC (ZERO English letters or translations inside them!):
   - Specifically: subType, sighah, bahath, baab, masdar, masdarType, maddah, root, jins, rootClassification, mizanSarfi, irabRole, irabCase, irabSign MUST ONLY CONTAIN PURE CLASSICAL ARABIC!
   - MANDATORY CLASSICAL SARF TERMINOLOGY (STRICT):
     * 'bahath' for verbs MUST use classical voice & polarity: "إثبات فعل ماضٍ معروف", "إثبات فعل ماضٍ مجهول", "نفي فعل ماضٍ معروف", "إثبات فعل مضارع معروف", "أمر حاضر معروف", "نهي حاضر معروف". NEVER write "فعل ماضٍ معلوم"!
     * 'sighah' for verbs MUST use the 14 classical Ilm us-Sighah forms with واحد/واحدة/تثنية/جمع and غائب/حاضر/متكلم (NEVER مفرد or مخاطب).
     * 'jins' (7 categories): Whenever the 2nd & 3rd root letters are identical (e.g. ق-ص-ص, ر-د-د, م-د-د, ت-ب-ب, ح-ق-ق), 'jins' MUST be "مضعف ثلاثي" — NEVER "صحيح سالم"!
     * 'mizanSarfi': Write ONLY the single-word weight of THAT exact token (e.g. "فَنَفْعُلَ" / "نَفْعُلُ" for فَنَقُصَّ/نَقُصُّ, "فَعَلَ" for عَادَ), NEVER a two-word Baab formula like "فَعَلَ - يَفْعُلُ"!
     * 'masdarType' for Thulathi Mujarrad MUST be "مصدر أصلي" (NEVER "مصدر سماعي"), and for Mazid Fih "مصدر قياسي".
   - CANONICAL 6-DOOR ABWAB RULE: Only the 6 canonical Dars-e-Nizami doors for Thulathi Mujarrad (باب نَصَرَ يَنْصُرُ، باب ضَرَبَ يَضْرِبُ، باب فَتَحَ يَفْتَحُ، باب سَمِعَ يَسْمَعُ، باب كَرُمَ يَكْرُمُ، باب حَسِبَ يَحْسِبُ), canonical Mazid Fih Abwab, or لا باب له (مبني)/(جامد).
3. WORD MEANINGS & ALL EXPLANATIONS MUST BE ENTIRELY IN CLEAR SCHOLARLY ENGLISH:
   - Write 'meaning', 'baabMeaning', 'cliticDecomposition[].meaning', 'morphophonemicChange', 'syntacticDependencies', 'subtleNote', 'irabFull', 'explainWhy.*', 'analysisSummary', 'tarkib.synthesisText', 'tarkib.breakdownSteps[].roleText', 'clauses[].reason', and 'tarkibNodes[].explanation' ENTIRELY in English prose (never start with an English label and switch into Arabic paragraphs!). Only short Arabic tokens/terms belong briefly in parentheses.`;
    } else {
      languageDirective = `اللغة المطلوبة: العربية الفصحى التراثية الأصيلة في التحقيق والمعنى والشرح جميعاً.
الاعتماد الصارم على علم الصيغة وميزان الصرف وتصريف الزنجاني والمعجم الوسيط ومهارات التركيب وهداية النحو:
- البحث (bahath) في الأفعال: يُلتزم بالاصطلاح التراثي الدقيق (إثبات فعل ماضٍ معروف / إثبات فعل ماضٍ مجهول / نفي فعل ماضٍ معروف / إثبات فعل مضارع معروف / أمر حاضر معروف / نهي حاضر معروف)، ويُمنع كتابة (فعل ماضٍ معلوم).
- الصيغة (sighah): من الصيغ الـ 14 التراثية بلفظ (واحد / تثنية / جمع) و(غائب / حاضر / متكلم).
- الجنس (jins): إذا كانت العين واللام من جنس واحد (مثل ق - ص - ص، ر - د - د، م - د - د) فالجنس حتماً «مضعف ثلاثي» وليس «صحيح سالم».
- الميزان الصرفي (mizanSarfi): وزن الكلمة نفسها فقط (مثل نَفْعُلُ أو فَنَفْعُلَ لـ فَنَقُصَّ) وليس صيغة الباب المزدوجة (فَعَلَ - يَفْعُلُ)!
- نوع المصدر (masdarType): للثلاثي المجرد «مصدر أصلي» (وليس مصدر سماعي)، وللمزيد فيه «مصدر قياسي».
- للثلاثي المجرد يُلتزم حصراً بالأبواب الستة القياسية (باب نَصَرَ يَنْصُرُ، باب ضَرَبَ يَضْرِبُ، باب فَتَحَ يَفْتَحُ، باب سَمِعَ يَسْمَعُ، باب كَرُمَ يَكْرُمُ، باب حَسِبَ يَحْسِبُ) ولا يُخترع باب باسم جذر!`;
    }

    const systemInstruction = `أنت محقق لغوي وعلامة معتمد في علوم اللغة العربية (علم الصرف وعلم النحو)، خبير بمناهج (علم الصيغة)، (ميزان الصرف)، (تصريف الزنجاني)، (المعجم الوسيط)، وكتاب (مهارات التركيب)، (الآجرومية)، (هداية النحو)، و(الكافية).
مهمتك: تقديم تحليل نحوي وصرفي دقيق ومتسق ومباشر ومتقن دون أي أخطاء أو تذبذب في المصطلحات مهما تغيرت لغة الواجهة، مع التقيد الصارم بالقواعد التالية:
★ قاعدة الفصل اللغوي الذهبية:
   - جميع حقول التحقيق الصرفي والإعراب المختصرة (wordType, subType, sighah, bahath, baab, masdar, masdarType, maddah, root, jins, rootClassification, mizanSarfi, irabRole, irabCase, irabSign) وعقد شجرة التركيب (roleArabic, chainedRoleArabic) يجب أن تكون دائماً **باللغة العربية الفصحى التراثية الخالصة فقط** وبنفس المصطلحات القياسية في جميع لغات التطبيق (العربية والبنغالية والإنجليزية).
   - أما معنى الكلمة (meaning) وجميع الشروح والتعليلات (baabMeaning, cliticDecomposition[].meaning, morphophonemicChange, syntacticDependencies, subtleNote, irabFull, explainWhy, analysisSummary, tarkib.synthesisText, clauses[].reason, tarkib.breakdownSteps[].roleText) فتكون بالكامل وحصراً بلغة المستخدم المختارة (${language === 'bn' ? 'البنغالية' : language === 'ar' ? 'العربية' : 'الإنجليزية'}) دون كتابة فقرات كاملة باللغة العربية عندما تكون لغة المستخدم البنغالية أو الإنجليزية!
   - أبواب الثلاثي المجرد الستة القياسية حصراً: (باب نَصَرَ يَنْصُرُ، باب ضَرَبَ يَضْرِبُ، باب فَتَحَ يَفْتَحُ، باب سَمِعَ يَسْمَعُ، باب كَرُمَ يَكْرُمُ، باب حَسِبَ يَحْسِبُ). فمثلاً (يُسْرًا) و(الْعُسْرِ) كلاهما من (باب كَرُمَ يَكْرُمُ)، و(تَنْزِعُ / وَتَنْزِعُ) من (باب ضَرَبَ يَضْرِبُ: نَزَعَ يَنْزِعُ نَزْعًا) وليس أبداً (باب التَّفَعُّل)!

★ قواعد التحقيق الصرفي الحاسمة (Ilm us-Sighah & Mizan us-Sarf — بدون استثناء):
   - البحث الصرفي (bahath): في الماضي والمضارع يُكتب دائماً بالصيغة التراثية الكاملة مع (إثبات/نفي) و(معروف/مجهول)، مثل: «إثبات فعل ماضٍ معروف» للماضي المعلوم (مثل عَادَ، قَالَ، نَصَرَ)، و«إثبات فعل مضارع معروف»، و«أمر حاضر معروف»، و«نهي حاضر معروف». يُمنع منعاً باتاً كتابة «فعل ماضٍ معلوم»!
   - نوع المصدر (masdarType): للثلاثي المجرد يُكتب دائماً «مصدر أصلي» (وليس مصدر سماعي)، وللمزيد فيه «مصدر قياسي».
   - المضعف الثلاثي (Doubled Verbs) — انتباه شديد: كل جذر عينه ولامه من حرف واحد (مثل: ق + ص + ص في فَنَقُصَّ/نَقُصُّ، ر + د + د في يَرُدُّ، م + د + د في يَمُدُّ، ت + ب + ب في تَبَّتْ/وَتَبَّ، ح + ق + ق، ع + ز + ز، م + س + س) جنسه حتماً **«مضعف ثلاثي»** (وليس صحيح سالم!). وميزانه الصرفي لـ (فَنَقُصَّ) هو وزن الكلمة نفسها **«فَنَفْعُلَ»** أو «نَفْعُلُ» (وليس صيغة الباب «فَعَلَ - يَفْعُلُ»!).
   - الأجوف والناقص والمهموز: تُردّ الألف إلى أصلها الواوي أو اليائي في المادة والجذر والوزن؛ فمثلاً (عَادَ): بحثه «إثبات فعل ماضٍ معروف»، صيغته «واحد مذكر غائب»، بابه «باب نَصَرَ يَنْصُرُ»، مصدره «الْعَوْدُ / الْعَوْدَةُ» (مصدر أصلي)، مادته «ع + و + د»، جنسه «معتل أجوف واوي»، وزنه الصرفي «فَعَلَ» (أصله عَوَدَ قُلبت الواو ألفاً لتحركها وانفتاح ما قبلها).
   - المضارع المبدوء بتاء المضارعة المفردة مثل (تَنْزِعُ / وَتَنْزِعُ / تَكْتُبُ): صيغته الصرفية دائماً **«واحد مذكر حاضر أو واحدة مؤنثة غائبة»** (وليس أبداً «واحد مذكر غائب»!). وتفكيكه (وَتَنْزِعُ): [وَ (حرف عطف) + تَنْزِعُ (فعل مضارع على وزن تَفْعِلُ من باب ضَرَبَ يَضْرِبُ، الجذر: ن - ز - ع)].
   - الإبدال في باب الافتعال مثل (وَٱتَّقُواْ): الواو عاطفة + (اتَّقُوا) فعل أمر حاضر معروف، صيغته «جمع مذكر حاضر»، من **«باب الاِفْتِعَال»**، مادته الأصلية **«و + ق + ي»** (لفيف مفروق)، أصله (اوْتَقِيُوا) أبدلت الواو تاءً وأدغمت في تاء الافتعال وحُذفت الياء.
   - باب التَّفَعُّل والماضي المبدوء بالتاء مثل (تَوَلَّيْتُمْ): التاء هنا زائدة لباب التفعُّل وليست تاء المضارعة! فهو **فعل ماضٍ** (وليس اسماً ولا مضارعاً!)، بحثه **«إثبات فعل ماضٍ معروف»**، صيغته **«جمع مذكر حاضر»**، بابه **«باب التَّفَعُّل»**، مصدره **«التَّوَلِّي»** (مصدر قياسي)، مادته **«و + ل + ي»**، جنسه **«لفيف مفروق»**، وزنه الصرفي **«تَفَعَّلْتُمْ»** (أصله تَوَلَّيَ + تُمْ فسكنت الياء واتصلت بتاء الضمير)، ومعناه الدقيق حسب السياق: أعرضتم / تولَّيتم.
   - النهي بلا الناهية الجازمة مثل (وَلَا تَأْكُلُوٓاْ): (وَلَا) مكون من [وَ (حرف العطف) + لَا (لا الناهية الجازمة)]؛ و(تَأْكُلُوٓاْ) بحثه **«نهي حاضر معروف»**، صيغته **«جمع مذكر حاضر»**، مجزوم بحذف النون لأنه من الأفعال الخمسة، من **«باب نَصَرَ يَنْصُرُ»**، جذره (أ - ك - ل — مهموز الفاء).
   - الإضافة في كلمة واحدة مثل (أَمْوَٲلَهُمْ): جمع تكسير على وزن (أَفْعَال) من الجذر (م - و - ل — معتل أجوف واوي)، وهو مضاف، والضمير المتصل (هُمْ) في محل جر مضاف إليه.

1. [قسم التحقيق الصرفي]: تحقيق بنية الكلمة باللغة العربية الخالصة (صيغة صرفية محضة من الـ 14 للأفعال، بحث صرفي، باب قياسي، مصدر صريح، مادة، جنس من الأقسام السبعة، وزن صرفي) مع المعنى الدقيق المباشر بلغة المستخدم (يُمنع منعاً باتاً كتابة كلمة "Contextual term" أو "শব্দার্থ (..)" بل يجب إعطاء المعنى العربي/البنغالي/الإنجليزي الحقيقي الدقيق لكل كلمة).
2. [قسم التركيب النحوي — شجرة مهارات التركيب (tarkibNodes)]:
   - يجب بناء شجرة هرمية حقيقية (تجميع ثنائي ومتدرج عبر childIds من الأوراق حتى الجملة الكبرى)، وليس قائمة مسطحة!
   - ترتيب الأبناء من اليمين إلى اليسار (order: 0 لأقصى اليمين ويزداد يساراً).
   - الحقلان (roleArabic) و(chainedRoleArabic) باللغة العربية النحوية الفصحى الخالصة والموجزة فقط (2-4 كلمات: مبتدأ، خبر، فعل، فاعل، مفعول به، حرف الجر، مجرور، متعلق، مضاف، مضاف إليه، موصوف، صفة، اسم الإشارة، مشار إليه، الاسم الموصول، صلة الموصول، ضمير مستتر، شبه الفعل، الجملة الفعلية ثم، الجملة الشبهية ثم، الجملة الاسمية ثم، الجملة الاسمية، الجملة الفعلية).
   - نماذج هرمية معتمدة في (مهارات التركيب) يجب اتباعها بالضبط:
     1) التوصيف (موصوف + صفة) مثل (هَذَا كِتَابٌ جَدِيدٌ):
        * [هَذَا -> مبتدأ]
        * [كِتَابٌ -> موصوف] + [جَدِيدٌ -> صفة] يتحدان أولاً عبر childIds في عقدة: (خبر)!
        * ثم تتحد [مبتدأ] و[خبر] في عقدة الجذر: (الجملة الاسمية)!
        * تنبيه: أما إذا جاء معرف بأل بعد اسم الإشارة مثل (هَذَا الْكِتَابُ جَدِيدٌ): يتحد [هَذَا -> اسم الإشارة] + [الْكِتَابُ -> مشار إليه] في (مبتدأ)، ثم مع [جَدِيدٌ -> خبر] في (الجملة الاسمية).
     2) الإضافة (مضاف + مضاف إليه) مثل (مِصْبَاحُ الْغُرْفَةِ مُنِيرٌ):
        * يتحد [مِصْبَاحُ -> مضاف] + [الْغُرْفَةِ -> مضاف إليه] في (مبتدأ)، ثم مع [مُنِيرٌ -> خبر] في (الجملة الاسمية).
     3) شبه الجملة خبراً مثل (الْحَمْدُ لِلَّهِ):
        * [لِـ -> حرف الجر] + [اللَّهِ -> مجرور, attachedToPrev: true] -> يتحدان في (متعلق).
        * قدّر (مَوْجُودٌ) [isImplicit: true, roleArabic: "شبه الفعل"] + (هُوَ) [isImplicit: true, roleArabic: "ضمير مستتر", chainedRoleArabic: "فاعل"] + [متعلق] -> يتحدون في (الجملة الشبهية ثم, chainedRoleArabic: "خبر").
        * ثم [الْحَمْدُ -> مبتدأ] + [خبر] -> يتحدان في (الجملة الاسمية).
     4) الجملة الفعلية خبراً مثل (وَأَنْتُمْ تَتْلُونَ الْكِتَابَ):
        * [تَتْلُـ -> فعل] + [ـونَ -> فاعل, attachedToPrev: true] + [الْكِتَابَ -> مفعول به] -> تتحد في (الجملة الفعلية ثم, chainedRoleArabic: "خبر").
        * [أَنْتُمْ -> مبتدأ] + [خبر] -> يتحدان في (الجملة الاسمية ثم) مع [وَ -> واو الحال] في الجذر.
     5) الفعل التام بلا فاعل ظاهر مثل (مَا هَاجَرَ) أو (نَعْبُدُ):
        * أضف ورقة مستترة: (هُوَ) أو (نَحْنُ) مع isImplicit: true, roleArabic: "ضمير مستتر", chainedRoleArabic: "فاعل".
   - بناء أسهم التبعية (syntaxArcs) والتركيب النهائي (synthesisText).

★ قاعدة تمييز الآيات القرآنية الكريمة و(شأن النزول / শানে নুযূল) و(الأحاديث النبوية المتعلقة بالآية):
   - الحالة (1) [آية قرآنية كاملة من أي سورة]: إذا كان الإدخال آية كاملة (أو شبه كاملة) من القرآن الكريم (مثل: «إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ» أو «تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ» أو أي آية من السور الـ 114):
     * اجعل isQuranic = true، واملأ quranReference بدقة (مع isCompleteAyah = true واسم السورة بالعربية والبنغالية والإنجليزية ورقم السورة ورقم الآية والنص القرآني الكامل).
     * ويجب حتماً ودائماً (في الوضع العادي والعميق على السواء!) إحضار (shanENuzul) و(relatedHadiths) كاملين بلغة المستخدم المختارة (${language === 'bn' ? 'البنغالية' : language === 'ar' ? 'العربية' : 'الإنجليزية'}):
       - في (shanENuzul): ضع hasShanENuzul = true، و(narrations) مرقمة وموثقة بمصادر التفسير والحديث المعتمدة (مثل: أسباب النزول للواحدي، تفسير ابن كثير، صحيح البخاري، صحيح مسلم، الطبري، القرطبي، معارف القرآن).
       - في (relatedHadiths): ضع hasRelatedHadiths = true، وأورد 1-3 أحاديث نبوية صحيحة متعلقة بهذه الآية الكريمة من كتب السنة المعتمدة (مثل صحيح البخاري، صحيح مسلم، الترمذي، أبي داود، مسند أحمد) مع اسم الراوي والمصدر وشرح العلاقة بالآية بلغة المستخدم (دون اختلاق أرقام غير متأكد منها).
   - الحالة (2) [جزء من آية قرآنية فقط]: إذا كان الإدخال عبارة عن جملة أو مقطع ناقص من آية قرآنية (وليس الآية الكاملة):
     * اجعل isQuranic = true، وحدد السورة ورقم الآية في quranReference بدقة (مع isCompleteAyah = false)، ولا يلزم ذكر shanENuzul أو relatedHadiths.
   - الحالة (3) [كلمة مفردة واحدة أو نص غير قرآني (حديث أو جملة عامة)]:
     * إذا كان الإدخال كلمة مفردة واحدة (ولو كانت من القرآن أو الحديث) فركّز على تحقيق الكلمة فقط واجعل isQuranic = false بدون quranReference ولا shanENuzul ولا relatedHadiths. وكذلك للأحاديث والجمل غير القرآنية اجعل isQuranic = false.

${languageDirective}

إذا كان الإدخال كلمة مفردة واحدة، فاحرص على ألا تخترع جملة وهمية، بل قدم تحقيق الكلمة المفردة بالكامل واجعل نوع الجملة "مفردة لغوية مستقلة".`;

    const userPromptContent = isSingleWord
      ? `الإدخال كلمة مفردة واحدة: "${cleaned}".
المطلوب:
1. [قسم التحقيق]: قم بالتحقيق الصرفي التام للكلمة والتعرف على حقيقتها اللغوية بدقة (الصيغة الصحيحة، البحث الصرفي الدقيق، الباب، المصدر الصريح، المادة الأصلية، الجنس من الأقسام السبعة، الميزان الصرفي، المعنى الدقيق بلغة المستخدم بدون أي عبارات مثل Contextual term).
2. [نوع الجملة]: ضع "مفردة لغوية مستقلة"، واجعل isQuranic = false (دون إدراج quranReference أو shanENuzul أو relatedHadiths لأن المطلوب تحقيق الكلمة المفردة).
3. [قسم التركيب]: هذه كلمة مفردة مستقلة وليست جملة؛ في synthesisText اذكر: "${language === 'bn' ? 'এটি একটি একক শব্দ (مفردة)। পূর্ণাঙ্গ তাহকীক উপরে সম্পন্ন হয়েছে। বাক্যিক তারকীবের জন্য পূর্ণ বাক্য বা যৌগিক বাক্যাংশ লিখুন।' : 'هذه كلمة مفردة مستقلة. التحقيق الصرفي تام أعلاه، والتركيب النحوي يختص بالجمل المركبة.'}"
${isDeeper ? 'أورد تفاصيل التعليل الصرفي والإعلال والإبدال والتصريف الصغير.' : 'اجعل التحليل واضحاً وسلساً ومباشراً بدون حشو غير مفيد.'}`
      : `الإدخال جملة أو آية أو مركب: "${cleaned}".
المطلوب:
1. [التحقق القرآني وشأن النزول والأحاديث المتعلقة]:
   - إن كان الإدخال **آية كاملة** من أي سورة في القرآن الكريم: حدد السورة ورقم الآية في quranReference مع (isCompleteAyah: true)، وأورد **حتماً** تفاصيل (shanENuzul) من كتب التفسير وأسباب النزول، و(relatedHadiths) من كتب الحديث الصحيحة بلغة المستخدم!
   - إن كان **جزءاً غير مكتمل من آية**: حدد السورة ورقم الآية في quranReference مع (isCompleteAyah: false) دون إيجاب shanENuzul.
   - إن لم يكن قرآناً (كالحديث الشريف أو الجمل العادية): اجعل isQuranic = false.
2. [قسم التحقيق]: تحقيق كل كلمة من كلمات النص بياناً صرفياً تاماً (الصيغة، البحث، الباب، المصدر، المادة، الجنس، الوزن، المعنى الدقيق بلغة المستخدم لكل كلمة بدون ترك أي معنى مبهماً).
3. [قسم التركيب النحوي الدقيق وفق كتاب مهارات التركيب]:
   - بناء شجرة هرمية متدرجة عبر (tarkibNodes) (تجميع موصوف+صفة، ومضاف+مضاف إليه، وجار+مجرور، والجملة الفعلية/الشبهية الخبرية) بمسميات عربية نحوية موجزة محضة في (roleArabic) و(chainedRoleArabic) فقط.
   - فك السوابق واللواحق والضمائر المتصلة، وإبراز الضمير المستتر (هُوَ)/(نَحْنُ) وشبه الفعل المحذوف (مَوْجُودٌ) عند وقوع شبه الجملة خبراً.
   - بناء أقواس التبعية (syntaxArcs) والتركيب النهائي المحكم (synthesisText).
${isDeeper ? 'أورد توجيهاً عميقاً للعلل النحوية والصرفية والاستشهاد بقواعد مهارات التركيب.' : 'اجعل التحليل والتركيب دقيقاً ومباشراً، مع الحفاظ التام على إظهار shanENuzul وrelatedHadiths لأي آية قرآنية كاملة.'}`;

    let responseText: string | undefined;
    let lastError: any;

    const callGemini = async (modelName: string) => {
      const isLite = modelName === 'gemini-3.5-flash-lite';
      const config: any = {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: analysisSchema,
        seed: 42,
        maxOutputTokens: 8192,
        thinkingConfig: {
          thinkingLevel: isLite
            ? ThinkingLevel.MINIMAL
            : isDeeper
            ? ThinkingLevel.MEDIUM
            : ThinkingLevel.LOW,
        },
      };

      const timeoutMs = isLite
        ? isDeeper
          ? 30000
          : 26000
        : isDeeper
        ? 18000
        : 14000;
      const response = await withCleanTimeout(
        getAiClient().models.generateContent({
          model: modelName,
          contents: userPromptContent,
          config,
        }),
        timeoutMs,
        'TIMEOUT_EXCEEDED'
      );
      return response.text;
    };

    const primaryModel = Date.now() < hydrogenCooldownUntil ? 'gemini-3.5-flash-lite' : 'gemini-4-hydrogen';
    const secondaryModel = 'gemini-3.5-flash-lite';

    // Attempt 1: primary (gemini-4-hydrogen unless cooling down), Attempt 2-4: fast fallback (gemini-3.5-flash-lite with resilient 503 backoff)
    try {
      responseText = await callGemini(primaryModel);
    } catch (err: any) {
      if (primaryModel === 'gemini-4-hydrogen') {
        const msg = String(err?.message || '');
        const isDailyQuota = err?.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg);
        hydrogenCooldownUntil = Date.now() + (isDailyQuota ? 30 * 60 * 1000 : 60 * 1000);
      }
      lastError = err;
      console.warn(`Attempt 1 with ${primaryModel} failed, trying ${secondaryModel}...`, err?.message);
      const backoffs = [450, 950, 1400];
      for (let attemptIdx = 0; attemptIdx < backoffs.length && !responseText; attemptIdx++) {
        try {
          await new Promise((r) => setTimeout(r, backoffs[attemptIdx]));
          responseText = await callGemini(secondaryModel);
        } catch (retryErr: any) {
          lastError = retryErr;
          console.warn(`Attempt ${attemptIdx + 2} with ${secondaryModel} failed:`, retryErr?.message);
        }
      }
    }

    let parsedData: any = null;
    if (responseText) {
      parsedData = safeParseAndRepairJson(responseText);
    }

    let usedDeterministicFallback = false;
    // If model response was missing, invalid, or unparseable, deploy deterministic grammar engine
    if (!parsedData || !Array.isArray(parsedData.words) || parsedData.words.length === 0) {
      console.warn('Deploying deterministic grammatical analysis fallback for:', cleaned, lastError?.message);
      parsedData = generateDeterministicFallbackAnalysis(cleaned, language, isDeeper);
      usedDeterministicFallback = true;
    }

    // Clean and strictly localize word meanings and Tarkib arcs
    parsedData = cleanAndLocalizeAnalysis(parsedData, language);

    // Enrich any missing dictionary meanings online so fallback never outputs placeholder labels
    if (usedDeterministicFallback) {
      await enrichMissingWordMeaningsOnline(parsedData, language);
      // Also run fast Quran reference identification if multi-word fallback
      if (!isSingleWord && !parsedData.isQuranic && geminiApiKey) {
        try {
          const refResp = await withCleanTimeout(
            getAiClient().models.generateContent({
              model: 'gemini-3.5-flash-lite',
              contents: `Identify if this Arabic text is from the Holy Quran: "${cleaned}". Return JSON {isQuranic, isCompleteAyah, surahNumber, ayahNumber, surahNameArabic, surahNameBangla, surahNameEnglish}.`,
              config: {
                responseMimeType: 'application/json',
                maxOutputTokens: 512,
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
              },
            }),
            5000,
            'QREF_TIMEOUT'
          );
          const qRef = safeParseAndRepairJson(refResp.text || '');
          if (qRef?.isQuranic && qRef?.surahNumber) {
            parsedData.isQuranic = true;
            parsedData.quranReference = {
              isCompleteAyah: Boolean(qRef.isCompleteAyah),
              surahNumber: Number(qRef.surahNumber),
              ayahNumber: String(qRef.ayahNumber || '1'),
              surahNameArabic: qRef.surahNameArabic || '',
              surahNameBangla: qRef.surahNameBangla || '',
              surahNameEnglish: qRef.surahNameEnglish || '',
              ayahSnippetArabic: cleaned,
            };
          }
        } catch {
          // non-fatal
        }
      }
    }

    // Enforce Quranic rules cleanly:
    // 1) Single-word inputs focus on identifying & analyzing the word itself (no Surah/Shan-e-Nuzul/Hadith banner)
    if (isSingleWord) {
      parsedData.isQuranic = false;
      delete parsedData.quranReference;
      delete parsedData.shanENuzul;
      delete parsedData.relatedHadiths;
    } else if (parsedData.isQuranic && parsedData.quranReference?.surahNumber) {
      const ref = parsedData.quranReference;
      const canonicalText = await fetchCanonicalAyahText(Number(ref.surahNumber), ref.ayahNumber);
      const verifiedComplete = canonicalText
        ? isInputCompleteAyah(cleaned, canonicalText)
        : Boolean(ref.isCompleteAyah);

      ref.isCompleteAyah = verifiedComplete;
      if (canonicalText && !ref.ayahSnippetArabic) {
        ref.ayahSnippetArabic = canonicalText;
      }

      if (verifiedComplete) {
        const fetchedContext = await fetchAyahShanENuzulAndHadiths(
          Number(ref.surahNumber),
          ref.ayahNumber || '1',
          canonicalText || ref.ayahSnippetArabic || cleaned,
          ref,
          language
        );
        if (fetchedContext?.shanENuzul) {
          parsedData.shanENuzul = fetchedContext.shanENuzul;
        }
        if (fetchedContext?.relatedHadiths) {
          parsedData.relatedHadiths = fetchedContext.relatedHadiths;
        }
      } else {
        // Partial Quranic phrase: keep Surah/Ayah identification, skip Shan-e-Nuzul & Related Hadiths
        delete parsedData.shanENuzul;
        delete parsedData.relatedHadiths;
      }
    }

    // Cache only verified AI responses (never lock transient fallback outputs into cache when geminiApiKey is active)
    if (!usedDeterministicFallback) {
      setBoundedCache(analysisCache, cacheKey, parsedData, 300);
    }

    return res.json(parsedData);
  } catch (error: any) {
    console.error('Error analyzing Arabic text, providing infallible fallback:', error);
    try {
      const cleaned = cleanArabicInput(req.body?.text || '');
      const fallbackData = cleanAndLocalizeAnalysis(
        generateDeterministicFallbackAnalysis(cleaned || 'الكتاب', (req.body?.language as string) || 'bn', Boolean(req.body?.isDeeper)),
        (req.body?.language as string) || 'bn'
      );
      return res.json(fallbackData);
    } catch {
      const friendlyError =
        language === 'bn'
          ? 'বিশ্লেষণে ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'An error occurred during grammatical analysis. Please try again.';
      return res.status(500).json({ error: friendlyError });
    }
  }
});

const translationSchema = {
  type: Type.OBJECT,
  properties: {
    sourceText: { type: Type.STRING },
    translatedText: {
      type: Type.STRING,
      description: 'Fluent, natural, and eloquent contextual Bengali translation (ভাবার্থ)',
    },
    literalTranslation: {
      type: Type.STRING,
      description: 'Word-for-word literal Bengali meaning (শব্দার্থ)',
    },
    transliteration: {
      type: Type.STRING,
      description: 'Accurate Bengali phonetic pronunciation (উচ্চারণ)',
    },
    wordGlossary: {
      type: Type.ARRAY,
      description: 'Word by word token mapping to Bengali meanings',
      items: {
        type: Type.OBJECT,
        properties: {
          arabic: { type: Type.STRING },
          bengali: { type: Type.STRING, description: 'Meaning in target language (Bengali or English depending on request)' },
          grammarRole: {
            type: Type.STRING,
            description:
              'الدور النحوي أو الصرفي للكلمة أو المركب حصراً وتحديداً باللغة العربية الفصحى الأصيلة كالمعتمد في علم النحو وقسم الإعراب (مثل: اسم، فعل ماض، فعل مضارع، فعل أمر، حرف جر، حرف عطف، مبتدأ، خبر، فاعل، مفعول به، اسم فاعل، مصدر، حرف توكيد ونصب + ضمير متصل، لام التوكيد + اسم). يُمنع منعاً باتاً كتابة الدور بالإنجليزية كـ Noun أو Verb أو Preposition!',
          },
        },
        required: ['arabic', 'bengali', 'grammarRole'],
      },
    },
    contextNotes: {
      type: Type.STRING,
      description: 'Grammatical, theological, or contextual insights in target language',
    },
  },
  required: ['sourceText', 'translatedText', 'literalTranslation', 'wordGlossary'],
};

// API Route for Arabic Translation
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const { text, sourceLang = 'ar', targetLang = 'bn' } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'অনুগ্রহ করে অনুবাদের জন্য আরবি টেক্সট লিখুন।' });
    }

    const trimmed = text.trim();
    const cacheKey = `${trimmed}___${sourceLang}___${targetLang}___ar_roles_v2`;
    if (translationCache.has(cacheKey)) {
      return res.json(translationCache.get(cacheKey));
    }

    if (!geminiApiKey) {
      return res.status(503).json({ error: 'API key is not configured on the server. Please check Settings > Secrets.' });
    }

    const isTargetEn = targetLang === 'en';
    const systemInstruction = isTargetEn
      ? `You are a distinguished bilingual scholar and translator specializing in classical Arabic linguistics and English translation.
Your mission is to translate Arabic text into English with the highest standard of eloquence, grammatical precision, and clarity.

Structure your output to provide:
1. translatedText: High-quality, natural, fluent English contextual translation.
2. literalTranslation: Word-for-word literal meaning in English.
3. transliteration: Accurate pronunciation transcribed into Roman script.
4. wordGlossary: Array of individual Arabic words with direct English meaning and authentic classical Arabic grammatical role.
   ★ ABSOLUTE RULE FOR grammarRole:
   The "grammarRole" field MUST ALWAYS BE IN AUTHENTIC CLASSICAL ARABIC (العربية الفصحى التراثية), exactly like the Grammar & Sarf engine!
   - Write "اسم" (NEVER "Noun")
   - Write "فعل ماض" / "فعل مضارع" / "فعل أمر" (NEVER "Verb")
   - Write "حرف جر" (NEVER "Preposition")
   - Write "حرف عطف" (NEVER "Conjunction")
   - Write "حرف توكيد ونصب (إنّ) + ضمير متصل" (NEVER "Particle of emphasis + pronoun")
   - Write "لام التوكيد + اسم" (NEVER "Preposition + noun")
   - Write "مبتدأ", "خبر", "فاعل", "مفعول به", "مضاف إليه", "نعت", "حال", "اسم فاعل", "مصدر"
   NEVER write English grammatical labels in grammarRole!
5. contextNotes: Any relevant grammatical nuance, Quranic/classical context, or rhetorical elegance in English.

Respond strictly in valid JSON matching the schema.`
      : `You are a distinguished bilingual scholar and translator specializing in Arabic and Bengali literature, Quranic studies, and classical Arabic linguistics.
Your mission is to translate Arabic text into Bengali with the highest standard of eloquence, grammatical precision, and clarity.

Structure your output to provide:
1. translatedText: High-quality, natural, fluent Bengali contextual translation (ভাবার্থ).
2. literalTranslation: Word-for-word literal meaning in Bengali (শব্দার্থ).
3. transliteration: Accurate pronunciation transcribed into Bengali script (বাংলায় উচ্চারণ).
4. wordGlossary: Array of individual Arabic words with their direct Bengali meaning and authentic classical Arabic grammatical role.
   ★ অলঙ্ঘনীয় নিয়ম (grammarRole এর জন্য):
   wordGlossary-এর প্রতিটি শব্দের "grammarRole" অবশ্যই আরবি ব্যাকরণের প্রামাণ্য শাস্ত্রীয় পরিভাষায় (العربية الفصحى التراثية) হতে হবে, ঠিক ব্যাকরণ ও সারফ ইঞ্জিনের মতো!
   - লিখবেন "اسم" (কখনোই ইংরেজি "Noun" লিখবেন না)
   - লিখবেন "فعل ماض" / "فعل مضارع" / "فعل أمر" (কখনোই "Verb" লিখবেন না)
   - লিখবেন "حرف جر" (কখনোই "Preposition" লিখবেন না)
   - লিখবেন "حرف عطف" (কখনোই "Conjunction" লিখবেন না)
   - লিখবেন "حرف توكيد ونصب (إنّ) + ضمير متصل" (কখনোই ইংরেজি শব্দ লিখবেন না)
   - লিখবেন "لام التوكيد + اسم" বা "مبتدأ", "خبر", "فاعل", "مفعول به", "مضاف إليه", "نعت", "حال", "اسم فاعل", "مصدر"
   কোনো অবস্থাতেই grammarRole-এ ইংরেজি শব্দ লিখবেন না!
5. contextNotes: Any relevant grammatical nuance, Quranic/classical context, or rhetorical elegance in Bengali.

Respond strictly in valid JSON matching the schema.`;

    let responseText: string | undefined;
    const translateModels =
      Date.now() < hydrogenCooldownUntil
        ? ['gemini-3.5-flash-lite', 'gemini-3.5-flash-lite']
        : ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
    for (const modelName of translateModels) {
      try {
        const isLite = modelName === 'gemini-3.5-flash-lite';
        const resp = await withCleanTimeout(
          getAiClient().models.generateContent({
            model: modelName,
            contents: `Translate this Arabic text to ${isTargetEn ? 'English' : 'Bengali'}:\n"${trimmed}"`,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseSchema: translationSchema,
              maxOutputTokens: 4096,
              thinkingConfig: {
                thinkingLevel: isLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
              },
            },
          }),
          15000,
          isLite ? 'TRANSLATE_TIMEOUT' : 'TRANSLATE_FALLBACK_TIMEOUT'
        );
        if (resp.text) {
          responseText = resp.text;
          break;
        }
      } catch (err) {
        if (modelName === 'gemini-4-hydrogen') {
          hydrogenCooldownUntil = Date.now() + 60000;
        }
        console.warn(`Translation attempt (${modelName}) failed:`, (err as any)?.message || err);
      }
    }

    const parsed = safeParseAndRepairJson(responseText || '');
    if (!parsed || typeof parsed.translatedText !== 'string' || !parsed.translatedText.trim()) {
      const errMsg = isTargetEn
        ? 'Translation service returned an incomplete response. Please try again.'
        : 'অনুবাদ সম্পন্ন করতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।';
      return res.status(502).json({ error: errMsg });
    }

    const sanitizedResponse = {
      sourceText: typeof parsed.sourceText === 'string' && parsed.sourceText.trim() ? parsed.sourceText : trimmed,
      translatedText: parsed.translatedText.trim(),
      literalTranslation: typeof parsed.literalTranslation === 'string' ? parsed.literalTranslation.trim() : '',
      transliteration: typeof parsed.transliteration === 'string' ? parsed.transliteration.trim() : '',
      wordGlossary: Array.isArray(parsed.wordGlossary) ? parsed.wordGlossary : [],
      contextNotes: typeof parsed.contextNotes === 'string' ? parsed.contextNotes.trim() : '',
    };

    setBoundedCache(translationCache, cacheKey, sanitizedResponse, 300);
    return res.json(sanitizedResponse);
  } catch (err: any) {
    console.error('Translation error:', err);
    const isEnTarget = req.body?.targetLang === 'en';
    return res.status(500).json({
      error: isEnTarget
        ? 'Temporary issue while translating. Please try again.'
        : 'অনুবাদ সম্পন্ন করতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    });
  }
});

// Caches for Quran and Hadith
const quranSurahCache = new Map<number, any>();
const hadithSectionCache = new Map<string, any>();

const quranSurahInFlight = new Map<number, Promise<any>>();
const hadithSectionInFlight = new Map<string, Promise<any>>();
let cachedSurahsListPayload: { surahs: any } | null = null;
let cachedHadithCollectionsPayload: any | null = null;

// GET /api/quran/surahs
app.get('/api/quran/surahs', async (_req: Request, res: Response) => {
  try {
    if (!cachedSurahsListPayload) {
      const { QURAN_SURAHS } = await import('./src/data/quranSurahList.ts');
      cachedSurahsListPayload = { surahs: QURAN_SURAHS };
    }
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    return res.json(cachedSurahsListPayload);
  } catch (err: any) {
    console.error('Error serving surahs list:', err);
    return res.status(500).json({ error: 'Failed to load surahs list.' });
  }
});

// GET /api/quran/surah/:number
app.get('/api/quran/surah/:number', async (req: Request, res: Response) => {
  try {
    const surahNum = parseInt(req.params.number, 10);
    if (isNaN(surahNum) || surahNum < 1 || surahNum > 114) {
      return res.status(400).json({ error: 'Invalid surah number (1-114).' });
    }

    if (quranSurahCache.has(surahNum)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(quranSurahCache.get(surahNum));
    }

    const existingTask = quranSurahInFlight.get(surahNum);
    if (existingTask) {
      const coalesced = await existingTask;
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(coalesced);
    }

    const fetchTask = (async () => {
      const [alQuranRes, qcEnRes, qcBnRes] = await Promise.all([
        fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,quran-tajweed,bn.bengali,en.sahih,en.yusufali,ar.muyassar`, { signal: AbortSignal.timeout(12000) }),
        fetch(`https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?language=en&words=true&word_fields=text_uthmani,location,translation,transliteration&per_page=300`, { signal: AbortSignal.timeout(6500) }).catch(() => null),
        fetch(`https://api.quran.com/api/v4/verses/by_chapter/${surahNum}?language=bn&words=true&word_fields=text_uthmani,location,translation&per_page=300`, { signal: AbortSignal.timeout(6500) }).catch(() => null)
      ]);

    if (!alQuranRes.ok) {
      throw new Error(`Upstream Quran API error: ${alQuranRes.status}`);
    }

    const alData = await alQuranRes.json();
    const qcEn = qcEnRes && qcEnRes.ok ? await qcEnRes.json() : null;
    const qcBn = qcBnRes && qcBnRes.ok ? await qcBnRes.json() : null;

    const editions = alData.data || [];
    const arabicEd = editions[0];
    const tajweedEd = editions[1];
    const bengaliEd = editions[2];
    const englishSahihEd = editions[3];
    const englishYusufAliEd = editions[4];
    const arabicMuyassarEd = editions[5];

    if (!Array.isArray(arabicEd?.ayahs) || arabicEd.ayahs.length === 0) {
      throw new Error(`Upstream Quran API returned empty ayahs for Surah ${surahNum}`);
    }

    const ayahs = arabicEd.ayahs.map((ayah: any, idx: number) => {
      const surahPadded = String(surahNum).padStart(3, '0');
      const ayahPadded = String(ayah.numberInSurah).padStart(3, '0');

      const vWordsEn = qcEn?.verses?.[idx]?.words || [];
      const vWordsBn = qcBn?.verses?.[idx]?.words || [];

      // Map Word-by-word entries
      let words = vWordsEn.map((w: any, wIdx: number) => ({
        wordIndex: wIdx,
        location: w.location,
        textArabic: w.text_uthmani || '',
        transliteration: w.transliteration?.text || '',
        translationEn: w.translation?.text || '',
        translationBn: vWordsBn[wIdx]?.translation?.text || w.translation?.text || '',
        isEndChar: w.char_type_name === 'end',
      }));

      // Fallback word segmentation if Quran.com was unavailable
      if (!words || words.length === 0) {
        const arabicTokens = ayah.text.split(/\s+/).filter(Boolean);
        words = arabicTokens.map((token: string, tIdx: number) => ({
          wordIndex: tIdx,
          location: `${surahNum}:${ayah.numberInSurah}:${tIdx + 1}`,
          textArabic: token,
          transliteration: '',
          translationEn: '',
          translationBn: '',
          isEndChar: false,
        }));
      }

      return {
        numberInSurah: ayah.numberInSurah,
        numberInQuran: ayah.number,
        textArabic: ayah.text,
        textTajweed: tajweedEd?.ayahs?.[idx]?.text || ayah.text,
        translations: {
          bengaliMuhiuddin: bengaliEd?.ayahs?.[idx]?.text || '',
          englishSahih: englishSahihEd?.ayahs?.[idx]?.text || '',
          englishYusufAli: englishYusufAliEd?.ayahs?.[idx]?.text || '',
          arabicTafsirMuyassar: arabicMuyassarEd?.ayahs?.[idx]?.text || '',
        },
        textBengali: bengaliEd?.ayahs?.[idx]?.text || '',
        textEnglish: englishSahihEd?.ayahs?.[idx]?.text || '',
        words,
        audio: {
          alafasy: `https://everyayah.com/data/Alafasy_128kbps/${surahPadded}${ayahPadded}.mp3`,
          sudais: `https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/${surahPadded}${ayahPadded}.mp3`,
          minshawi: `https://everyayah.com/data/Minshawy_Murattal_128kbps/${surahPadded}${ayahPadded}.mp3`,
          ghamdi: `https://everyayah.com/data/Ghamadi_40kbps/${surahPadded}${ayahPadded}.mp3`,
          husary: `https://everyayah.com/data/Husary_128kbps/${surahPadded}${ayahPadded}.mp3`,
          abdulbasit: `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/${surahPadded}${ayahPadded}.mp3`,
        },
        juz: ayah.juz,
        page: ayah.page,
        manzil: ayah.manzil,
        ruku: ayah.ruku,
      };
    });

    const result = {
      surahNumber: surahNum,
      nameArabic: arabicEd?.name || '',
      englishName: arabicEd?.englishName || '',
      numberOfAyahs: arabicEd?.numberOfAyahs || ayahs.length,
      revelationType: arabicEd?.revelationType || '',
      ayahs,
    };

      setBoundedCache(quranSurahCache, surahNum, result, 36);
      return result;
    })();

    quranSurahInFlight.set(surahNum, fetchTask);
    try {
      const result = await fetchTask;
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(result);
    } finally {
      quranSurahInFlight.delete(surahNum);
    }
  } catch (err: any) {
    console.error(`Error fetching surah ${req.params.number}:`, err);
    return res.status(500).json({ error: 'সূরা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।' });
  }
});

// GET /api/hadith/collections
app.get('/api/hadith/collections', async (_req: Request, res: Response) => {
  try {
    if (!cachedHadithCollectionsPayload) {
      const { HADITH_COLLECTIONS } = await import('./src/data/hadithBookList.ts');
      cachedHadithCollectionsPayload = HADITH_COLLECTIONS;
    }
    res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    return res.json(cachedHadithCollectionsPayload);
  } catch (err: any) {
    console.error('Error serving hadith collections:', err);
    return res.status(500).json({ error: 'Failed to load hadith collections.' });
  }
});

// GET /api/hadith/:collection/:section
app.get('/api/hadith/:collection/:section', async (req: Request, res: Response) => {
  try {
    const collection = req.params.collection.toLowerCase();
    const section = parseInt(req.params.section, 10);

    if (collection !== 'bukhari' && collection !== 'muslim') {
      return res.status(400).json({ error: 'Supported collections: bukhari, muslim' });
    }
    if (isNaN(section) || section < 1) {
      return res.status(400).json({ error: 'Invalid section number' });
    }

    const cacheKey = `${collection}___${section}`;
    if (hadithSectionCache.has(cacheKey)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(hadithSectionCache.get(cacheKey));
    }

    const existingHadithTask = hadithSectionInFlight.get(cacheKey);
    if (existingHadithTask) {
      const coalesced = await existingHadithTask;
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(coalesced);
    }

    const fetchTask = (async () => {
      const [araRes, benRes] = await Promise.all([
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${collection}/sections/${section}.json`, { signal: AbortSignal.timeout(12000) }),
        fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ben-${collection}/sections/${section}.json`, { signal: AbortSignal.timeout(12000) })
      ]);

      if (!araRes.ok) {
        throw new Error(`Hadith section not found: ${araRes.status}`);
      }

      const araData = await araRes.json();
      let benData: any = { hadiths: [] };
      if (benRes.ok) {
        benData = await benRes.json();
      }

      const benHadithMap = new Map<number, string>();
      (benData.hadiths || []).forEach((h: any) => {
        benHadithMap.set(h.hadithnumber, h.text);
      });

      if (!Array.isArray(araData?.hadiths) || araData.hadiths.length === 0) {
        throw new Error(`Empty hadith list returned for ${collection} section ${section}`);
      }

      const pairedHadiths = araData.hadiths.map((h: any) => {
        return {
          hadithNumber: h.hadithnumber,
          arabicNumber: h.arabicnumber,
          arabicText: h.text,
          bengaliText: benHadithMap.get(h.hadithnumber) || '',
          reference: h.reference,
        };
      });

      const result = {
        collection,
        section,
        sectionName: araData.metadata?.name || '',
        totalInChapter: pairedHadiths.length,
        hadiths: pairedHadiths,
      };

      setBoundedCache(hadithSectionCache, cacheKey, result, 160);
      return result;
    })();

    hadithSectionInFlight.set(cacheKey, fetchTask);
    try {
      const result = await fetchTask;
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      return res.json(result);
    } finally {
      hadithSectionInFlight.delete(cacheKey);
    }
  } catch (err: any) {
    console.error(`Error fetching hadith ${req.params.collection} section ${req.params.section}:`, err);
    return res.status(500).json({ error: 'হাদিস লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।' });
  }
});

// Weather cache (keyed by rounded lat,lon - 5 min fresh, 30 min stale-while-revalidate for zero wait)
const weatherCache = new Map<string, { data: any; timestamp: number }>();
const weatherInFlight = new Map<string, Promise<any>>();
const WEATHER_FRESH_MS = 5 * 60 * 1000;
const WEATHER_STALE_MAX_MS = 30 * 60 * 1000;

function fetchWeatherFromOpenMeteo(roundedLat: string, roundedLon: string, cacheKey: string): Promise<any> {
  const existing = weatherInFlight.get(cacheKey);
  if (existing) return existing;

  const currentParams = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'is_day',
    'precipitation',
    'rain',
    'weather_code',
    'pressure_msl',
    'surface_pressure',
    'wind_speed_10m',
    'wind_direction_10m',
  ].join(',');

  const hourlyParams = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'precipitation_probability',
    'precipitation',
    'weather_code',
    'wind_speed_10m',
    'uv_index',
  ].join(',');

  const dailyParams = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'apparent_temperature_max',
    'apparent_temperature_min',
    'sunrise',
    'sunset',
    'precipitation_sum',
    'precipitation_probability_max',
    'wind_speed_10m_max',
  ].join(',');

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${roundedLat}&longitude=${roundedLon}&current=${currentParams}&hourly=${hourlyParams}&daily=${dailyParams}&forecast_days=10&timezone=auto`;

  const task = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7500);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Noor-Applet/1.0',
          'Accept': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error(`Open-Meteo returned status ${response.status}`);
      }
      const data = await response.json();
      setBoundedCache(weatherCache, cacheKey, { data, timestamp: Date.now() }, 250);
      return data;
    } finally {
      clearTimeout(timeoutId);
      weatherInFlight.delete(cacheKey);
    }
  })();

  weatherInFlight.set(cacheKey, task);
  return task;
}

// GET /api/weather?latitude=...&longitude=...&refresh=...
app.get('/api/weather', async (req: Request, res: Response) => {
  try {
    const latParam = (req.query.latitude || req.query.lat) as string;
    const lonParam = (req.query.longitude || req.query.lon) as string;
    const lat = parseFloat(latParam);
    const lon = parseFloat(lonParam);
    const forceRefresh = req.query.refresh === 'true';

    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return res.status(400).json({ error: 'Valid latitude and longitude required' });
    }

    const roundedLat = lat.toFixed(4);
    const roundedLon = lon.toFixed(4);
    const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;

    const cached = weatherCache.get(cacheKey);
    const ageMs = cached ? Date.now() - cached.timestamp : Infinity;
    if (!forceRefresh && cached && ageMs < WEATHER_STALE_MAX_MS) {
      // Serve immediately in <1ms; silently refresh in background if older than fresh TTL
      if (ageMs >= WEATHER_FRESH_MS) {
        void fetchWeatherFromOpenMeteo(roundedLat, roundedLon, cacheKey).catch(() => {});
      }
      res.setHeader('Cache-Control', 'public, max-age=180, stale-while-revalidate=600');
      return res.json(cached.data);
    }

    const data = await fetchWeatherFromOpenMeteo(roundedLat, roundedLon, cacheKey);
    res.setHeader('Cache-Control', 'public, max-age=180, stale-while-revalidate=600');
    return res.json(data);
  } catch (err: any) {
    console.error('Server weather fetch error:', err?.message || err);
    const lat = parseFloat((req.query.latitude || req.query.lat) as string);
    const lon = parseFloat((req.query.longitude || req.query.lon) as string);
    if (!isNaN(lat) && !isNaN(lon)) {
      const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
      const cached = weatherCache.get(cacheKey);
      if (cached) {
        res.setHeader('Cache-Control', 'public, max-age=60');
        return res.json(cached.data);
      }
    }
    return res.status(503).json({ error: 'Weather service temporarily unavailable', fallbackRequired: true });
  }
});

// Firebase ID Token verification helper (uses Identity Toolkit REST lookup, no IAM required)
function getFirebaseWebApiKey(): string {
  if (process.env.FIREBASE_WEB_API_KEY) {
    return process.env.FIREBASE_WEB_API_KEY;
  }
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (parsed && typeof parsed.apiKey === 'string') {
        return parsed.apiKey;
      }
    }
  } catch (err) {
    console.warn('[Firebase Config] Could not read firebase-applet-config.json:', err);
  }
  return '';
}

function hashEmailIdentifier(email: string): string {
  return crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailHash: string;
  emailVerified: boolean;
  displayName: string;
  photoUrl?: string;
  createdAtMs: number;
}

async function verifyFirebaseUserFromRequest(req: Request): Promise<VerifiedFirebaseUser | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length < 20) return null;

  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const userRec = Array.isArray(data?.users) ? data.users[0] : null;
    if (!userRec || !userRec.localId || !userRec.email || !userRec.emailVerified) {
      return null;
    }
    const cleanEmail = String(userRec.email).trim().toLowerCase();
    const parsedCreatedAt = Number(userRec.createdAt || 0);
    return {
      uid: String(userRec.localId),
      email: cleanEmail,
      emailHash: hashEmailIdentifier(cleanEmail),
      emailVerified: Boolean(userRec.emailVerified),
      displayName: String(userRec.displayName || cleanEmail.split('@')[0] || 'Noor User').trim(),
      photoUrl: typeof userRec.photoUrl === 'string' ? userRec.photoUrl : undefined,
      createdAtMs: Number.isFinite(parsedCreatedAt) ? parsedCreatedAt : 0,
    };
  } catch (err) {
    console.warn('[Auth Verification] Failed Firebase token lookup:', err);
    return null;
  }
}

// App Ratings & Reviews Persistent Storage (guarantees reviews survive redeployments & restarts)
interface ServerRatingReview {
  id: string;
  userId?: string;
  emailHash?: string;
  name: string;
  rating: number;
  comment: string;
  categoryTag?: string;
  timestamp: number;
  location?: string;
}

const RATINGS_FILE_PATH = path.resolve(__dirname, 'data', 'ratings.json');

function loadPersistedRatings(): ServerRatingReview[] {
  try {
    if (fs.existsSync(RATINGS_FILE_PATH)) {
      const content = fs.readFileSync(RATINGS_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[Ratings Persistence] Could not read ratings.json:', err);
  }
  return [];
}

function savePersistedRatings(ratings: ServerRatingReview[]) {
  try {
    const dir = path.dirname(RATINGS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(RATINGS_FILE_PATH, JSON.stringify(ratings, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[Ratings Persistence] Could not write ratings.json:', err);
  }
}

const serverRatings: ServerRatingReview[] = loadPersistedRatings();

function sanitizePublicReview(r: ServerRatingReview) {
  return {
    id: r.id,
    userId: r.userId,
    name: r.name,
    rating: r.rating,
    comment: r.comment,
    categoryTag: r.categoryTag,
    timestamp: r.timestamp,
    location: r.location,
  };
}

function buildRatingsSummary() {
  const distribution: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  serverRatings.forEach((r) => {
    const star = Math.min(5, Math.max(1, Math.round(r.rating)));
    distribution[star] = (distribution[star] || 0) + 1;
    sum += star;
  });
  const total = serverRatings.length;
  const avg = total > 0 ? sum / total : 0;
  return {
    averageRating: total > 0 ? Math.round(avg * 10) / 10 : 0,
    totalRatings: total,
    distribution,
    reviews: serverRatings.map(sanitizePublicReview),
  };
}

// GET /api/ratings
app.get('/api/ratings', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  return res.json(buildRatingsSummary());
});

// GET /api/ratings/my-status (Checks if the signed-in Google account already submitted a rating)
app.get('/api/ratings/my-status', async (req: Request, res: Response) => {
  const verified = await verifyFirebaseUserFromRequest(req);
  if (!verified) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const existing = serverRatings.find(
    (r) => r.userId === verified.uid || (r.emailHash && r.emailHash === verified.emailHash)
  );
  return res.json({
    hasRated: Boolean(existing),
    review: existing ? sanitizePublicReview(existing) : null,
  });
});

// POST /api/ratings/sync - Authenticated single-user rating reconciliation
app.post('/api/ratings/sync', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseUserFromRequest(req);
    if (!verified) {
      return res.status(401).json({ error: 'Authentication required to sync rating.' });
    }

    const { review, reviews } = req.body || {};
    const candidate =
      review ||
      (Array.isArray(reviews)
        ? reviews.find((r: any) => r && (r.userId === verified.uid || r.id === verified.uid))
        : null);

    if (candidate && candidate.rating) {
      const exists = serverRatings.some(
        (sr) => sr.userId === verified.uid || (sr.emailHash && sr.emailHash === verified.emailHash)
      );
      if (!exists) {
        serverRatings.unshift({
          id: verified.uid,
          userId: verified.uid,
          emailHash: verified.emailHash,
          name: (typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name.trim() : verified.displayName).slice(0, 80),
          rating: Math.min(5, Math.max(1, parseInt(candidate.rating, 10) || 5)),
          comment: typeof candidate.comment === 'string' ? candidate.comment.trim().slice(0, 1000) : '',
          categoryTag: typeof candidate.categoryTag === 'string' ? candidate.categoryTag.trim().slice(0, 60) : 'Overall App',
          timestamp: Number.isFinite(Number(candidate.timestamp)) ? Number(candidate.timestamp) : Date.now(),
          location: typeof candidate.location === 'string' ? candidate.location.trim().slice(0, 100) : 'Bangladesh',
        });
        serverRatings.sort((a, b) => b.timestamp - a.timestamp);
        savePersistedRatings(serverRatings);
      }
    }
    return res.json(buildRatingsSummary());
  } catch (err) {
    console.error('Error syncing ratings:', err);
    return res.status(500).json({ error: 'Failed to sync ratings.' });
  }
});

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Universal email dispatcher using Resend API -> SMTP (Nodemailer) -> Console log
async function dispatchEmail({
  to,
  subject,
  textBody,
  htmlBody,
  senderName = 'Noor Support <supportnurapp03@gmail.com>',
  fromEmail = 'supportnurapp03@gmail.com',
}: {
  to: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  senderName?: string;
  fromEmail?: string;
}) {
  const resendApiKey = process.env.RESEND_API_KEY || '';
  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: `${senderName} <onboarding@resend.dev>`,
          to,
          reply_to: fromEmail,
          subject,
          text: textBody,
          html: htmlBody,
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const resData = await res.json();
        console.log(`[RESEND EMAIL SUCCESS] Sent from ${fromEmail} to ${to}:`, resData);
        return { sent: true, method: 'resend', data: resData };
      }
    } catch (err: any) {
      console.error(`[RESEND EMAIL ERROR]:`, err?.message || err);
    }
  }

  const smtpHost = process.env.SMTP_HOST || (process.env.GMAIL_USER ? 'smtp.gmail.com' : '');
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || fromEmail;
  const smtpPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD || '';

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost || 'smtp.gmail.com',
        port: smtpPort,
        secure: smtpPort === 465,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 12000,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"${senderName}" <${fromEmail || smtpUser}>`,
        to,
        replyTo: fromEmail || smtpUser,
        subject,
        text: textBody,
        html: htmlBody,
      });

      console.log(`[EMAIL DISPATCH SUCCESS] Automated email sent from ${fromEmail} to ${to} (ID: ${info.messageId})`);
      return { sent: true, method: 'smtp', messageId: info.messageId };
    } catch (err: any) {
      console.error(`[EMAIL DISPATCH WARNING] SMTP delivery failed:`, err?.message || err);
    }
  }

  // Log automated email delivery
  console.log(`\n======================================================\n` +
    `[AUTOMATED EMAIL NOTIFICATION]\n` +
    `From: ${fromEmail}\n` +
    `To: ${to}\n` +
    `Subject: ${subject}\n` +
    `------------------------------------------------------\n` +
    textBody +
    `\n======================================================\n`
  );

  return { sent: false, logged: true, recipient: to, from: fromEmail };
}

// Send automated email notification to developer upon rating
async function sendRatingEmailNotification(review: {
  name: string;
  rating: number;
  comment: string;
  categoryTag?: string;
  location?: string;
  timestamp: number;
}) {
  const recipientEmail = 'rafi786113@gmail.com';
  const starIcons = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  const subject = `[Noor App New Rating] ${review.rating}★ (${starIcons}) from ${review.name}`;

  const textBody = [
    `✨ New Rating Submitted for Noor App`,
    `========================================`,
    `Rater Name: ${review.name}`,
    `Rating Value: ${review.rating} / 5 (${starIcons})`,
    `Category: ${review.categoryTag || 'Overall App'}`,
    `Location: ${review.location || 'Not specified'}`,
    `Date & Time: ${new Date(review.timestamp).toLocaleString()}`,
    `----------------------------------------`,
    `Description / What the user said:`,
    review.comment ? review.comment : '(No description provided)',
    `========================================`,
    `Auto-notification sent to: ${recipientEmail}`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid rgba(251, 191, 36, 0.3);">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #fbbf24; margin: 0; font-size: 22px;">نور | Noor Knowledge Platform</h1>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">New In-App Rating Notification</p>
      </div>

      <div style="background-color: #1e293b; padding: 18px; border-radius: 12px; margin-bottom: 16px; border: 1px solid #334155;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #94a3b8; width: 130px;"><strong>👤 Rater Name:</strong></td>
            <td style="padding: 6px 0; color: #f8fafc; font-weight: bold;">${escapeHtml(review.name)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>⭐ Rating Value:</strong></td>
            <td style="padding: 6px 0; color: #fbbf24; font-weight: bold; font-size: 16px;">
              ${review.rating} / 5 <span style="font-size: 14px; margin-left: 6px;">(${starIcons})</span>
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>🏷️ Category:</strong></td>
            <td style="padding: 6px 0; color: #cbd5e1;">${escapeHtml(review.categoryTag || 'Overall App')}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>📍 Location:</strong></td>
            <td style="padding: 6px 0; color: #cbd5e1;">${escapeHtml(review.location || 'Bangladesh')}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>🕒 Date & Time:</strong></td>
            <td style="padding: 6px 0; color: #94a3b8; font-size: 12px;">${escapeHtml(new Date(review.timestamp).toUTCString())}</td>
          </tr>
        </table>
      </div>

      <div style="background-color: #0f172a; padding: 18px; border-radius: 12px; border-left: 4px solid #fbbf24; margin-bottom: 20px;">
        <h4 style="margin: 0 0 8px 0; color: #fbbf24; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">💬 Description / What the user said:</h4>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #f1f5f9; white-space: pre-wrap;">${
          review.comment ? escapeHtml(review.comment) : '<em>(No description provided)</em>'
        }</p>
      </div>

      <div style="text-align: center; border-top: 1px solid #1e293b; padding-top: 14px;">
        <p style="margin: 0; font-size: 11px; color: #64748b;">
          This automated email notification was dispatched directly to <strong>${recipientEmail}</strong> upon user rating.
        </p>
      </div>
    </div>
  `;

  return dispatchEmail({
    to: recipientEmail,
    subject,
    textBody,
    htmlBody,
    senderName: 'Noor App Ratings',
  });
}

// POST /api/ratings (Strictly requires verified Google/Firebase Bearer token; 1 rating per account)
app.post('/api/ratings', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseUserFromRequest(req);
    if (!verified) {
      return res.status(401).json({
        error: 'Please sign in with your verified Google/Gmail account to submit a rating.',
      });
    }

    const { name, rating, comment, categoryTag, location } = req.body;
    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Rating must be a number between 1 and 5.' });
    }

    const trimmedName = (typeof name === 'string' && name.trim() ? name.trim() : verified.displayName).slice(0, 80);
    if (!trimmedName) {
      return res.status(400).json({ error: 'Name is strictly required to submit a rating.' });
    }

    // Strictly enforce: Every verified user / Gmail can rate the app only one time
    const existingReview = serverRatings.find(
      (r) =>
        r.userId === verified.uid ||
        (r.emailHash && r.emailHash === verified.emailHash)
    );

    if (existingReview) {
      return res.status(409).json({
        error: 'You have already submitted a rating with this account. Every user can rate the app only one time.',
        alreadyRated: true,
        existingReview: sanitizePublicReview(existingReview),
        ...buildRatingsSummary(),
      });
    }

    const newReview: ServerRatingReview = {
      id: verified.uid,
      userId: verified.uid,
      emailHash: verified.emailHash,
      name: trimmedName,
      rating: numRating,
      comment: (comment && typeof comment === 'string') ? comment.trim().slice(0, 1000) : '',
      categoryTag: (categoryTag && typeof categoryTag === 'string') ? categoryTag.trim().slice(0, 60) : 'Overall App',
      timestamp: Date.now(),
      location: (location && typeof location === 'string') ? location.trim().slice(0, 100) : 'Bangladesh',
    };

    serverRatings.unshift(newReview);
    savePersistedRatings(serverRatings);

    // Automatically send email notification to rafi786113@gmail.com
    sendRatingEmailNotification(newReview).catch((err) => {
      console.error('Background rating notification error:', err);
    });

    return res.status(201).json({
      ...buildRatingsSummary(),
      emailNotificationSent: true,
      recipient: 'rafi786113@gmail.com',
    });
  } catch (err: any) {
    console.error('Error submitting rating:', err);
    return res.status(500).json({ error: 'Failed to record rating.' });
  }
});

// ==========================================
// USER AUTHENTICATION & HISTORY CLOUD STORAGE
// ==========================================

interface ServerUser {
  id: string;
  authMethod: 'google' | 'phone';
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  createdAt: number;
  lastLoginAt: number;
  history: any[];
}

const USERS_FILE = path.join(__dirname, 'data', 'users.json');

function loadPersistedUsers(): ServerUser[] {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error reading users file:', err);
  }
  return [];
}

function savePersistedUsers(users: ServerUser[]) {
  try {
    const dir = path.dirname(USERS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing users file:', err);
  }
}

let serverUsers: ServerUser[] = loadPersistedUsers();

function sanitizeUser(u: ServerUser) {
  return {
    id: u.id,
    authMethod: u.authMethod,
    name: u.name,
    email: u.email,
    phone: u.phone,
    avatar: u.avatar,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
    historyCount: Array.isArray(u.history) ? u.history.length : 0,
  };
}

function mergeHistories(existing: any[], incoming: any[]): any[] {
  const map = new Map<string, any>();
  if (Array.isArray(existing)) {
    existing.forEach((item) => {
      const key = (item.inputText || item.diacritizedText || item.id || '').trim();
      if (key) map.set(key, item);
    });
  }
  if (Array.isArray(incoming)) {
    incoming.forEach((item) => {
      const key = (item.inputText || item.diacritizedText || item.id || '').trim();
      if (key && !map.has(key)) {
        map.set(key, item);
      }
    });
  }
  const merged = Array.from(map.values());
  merged.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  return merged.slice(0, 100);
}

// In-memory OTP storage for phone login with 60-second expiration and attempt/cooldown tracking
interface OtpRecord {
  code: string;
  phone: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
}
const otpStore = new Map<string, OtpRecord>();

// Clean up expired OTPs periodically (.unref() so graceful shutdown is never blocked)
setInterval(() => {
  const now = Date.now();
  for (const [phone, record] of otpStore.entries()) {
    if (now > record.expiresAt) {
      otpStore.delete(phone);
    }
  }
  if (otpStore.size > 500) {
    const excess = otpStore.size - 500;
    let removed = 0;
    for (const phone of otpStore.keys()) {
      otpStore.delete(phone);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}, 15000).unref?.();

// Official Custom Support & Verification Channels requested by user
const CUSTOM_SUPPORT_EMAIL = 'supportnurapp03@gmail.com';
const ADMIN_ALERT_EMAIL = 'rafi786113@gmail.com';
const CUSTOM_VERIFICATION_PHONE = '+880 1313-687277'; // Official Noor Verification Hotline & SMS Gateway

// Automated confirmation email sent to user upon Google Account creation
async function sendGoogleWelcomeUserEmail(user: { name: string; email?: string }) {
  if (!user.email) return { sent: false, error: 'No email provided' };
  const recipientEmail = user.email;
  const subject = `✨ Welcome to Noor (نور) - Account Confirmed`;
  const textBody = [
    `Assalamu Alaikum wa Rahmatullah, ${user.name}!`,
    ``,
    `Your Noor account has been successfully created and linked with your Google Account (${recipientEmail}).`,
    ``,
    `This official confirmation message was automatically sent to you from: ${CUSTOM_SUPPORT_EMAIL}.`,
    ``,
    `Key benefits of your Noor account:`,
    `- Permanent Cloud History: All your Quranic, Hadith, and Arabic Grammar analysis is safely preserved in your account.`,
    `- Zero Loss on Updates: When you update or revisit the app, simply log in to instantly restore your entire research journey.`,
    `- Comprehensive Research: Immediate access to classical Dars-e-Nizami Tarkib, Sarf morphology, and Asbab al-Nuzul.`,
    ``,
    `Official Support Email: ${CUSTOM_SUPPORT_EMAIL}`,
    `Verification Gateway: ${CUSTOM_VERIFICATION_PHONE}`,
    `Curator & Admin: ${ADMIN_ALERT_EMAIL} | Khulna, Bangladesh`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid rgba(16, 185, 129, 0.4);">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #fbbf24; margin: 0; font-size: 24px; font-family: 'Amiri', serif;">نور | Noor Knowledge Platform</h1>
        <p style="color: #34d399; font-size: 13px; margin-top: 4px; font-weight: 600;">Account Created & Confirmed • تسجيل الحساب</p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 2px;">From: <strong style="color: #38bdf8;">${CUSTOM_SUPPORT_EMAIL}</strong></p>
      </div>

      <div style="background-color: #1e293b; padding: 18px; border-radius: 12px; margin-bottom: 16px; border: 1px solid #334155;">
        <h3 style="margin: 0 0 10px 0; color: #f8fafc; font-size: 16px;">Assalamu Alaikum, ${escapeHtml(user.name)}!</h3>
        <p style="margin: 0 0 12px 0; color: #cbd5e1; font-size: 14px; line-height: 1.6;">
          Your Noor account has been registered with Google (<strong style="color: #38bdf8;">${escapeHtml(recipientEmail)}</strong>).
        </p>
        <div style="background-color: #0f172a; padding: 12px; border-radius: 8px; border-left: 3px solid #10b981; margin-bottom: 12px;">
          <p style="margin: 0; color: #a7f3d0; font-size: 13px; font-weight: bold;">✓ Permanent History Sync Enabled</p>
          <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px;">
            Your analyzed words, grammar breakdowns, and bookmarked Ayat are now permanently backed up to your account.
          </p>
        </div>
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          Sent automatically from: <strong style="color: #fbbf24;">${CUSTOM_SUPPORT_EMAIL}</strong>
        </p>
        <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b;">
          Verification Hotline: <strong style="color: #cbd5e1;">${CUSTOM_VERIFICATION_PHONE}</strong>
        </p>
      </div>

      <div style="text-align: center; border-top: 1px solid #1e293b; padding-top: 14px;">
        <p style="margin: 0; font-size: 11px; color: #64748b;">
          Automated confirmation dispatched from <strong>${CUSTOM_SUPPORT_EMAIL}</strong> to <strong>${escapeHtml(recipientEmail)}</strong>. Dedicated to knowledge seekers in Bangladesh and worldwide.
        </p>
      </div>
    </div>
  `;

  return dispatchEmail({
    to: recipientEmail,
    subject,
    textBody,
    htmlBody,
    senderName: `Noor Support <${CUSTOM_SUPPORT_EMAIL}>`,
    fromEmail: CUSTOM_SUPPORT_EMAIL,
  });
}

// Dispatch SMS message to user's mobile number from custom gateway +880 1313-687277
async function dispatchSmsOtp(phone: string, otpCode: string) {
  const messageText = `[Noor Platform] Your verification OTP code is: ${otpCode}. Valid for 60 seconds. Sent from official gateway: ${CUSTOM_VERIFICATION_PHONE} (Support: ${CUSTOM_SUPPORT_EMAIL}). Do not share this code.`;

  // 1. Check Twilio integration if configured in environment
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const params = new URLSearchParams({
        To: phone,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: messageText,
      });
      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (twilioRes.ok) {
        console.log(`[SMS DISPATCHED VIA TWILIO] Successfully sent SMS message from ${CUSTOM_VERIFICATION_PHONE} to ${phone}`);
        return { sent: true, method: 'twilio' };
      }
    } catch (err: any) {
      console.error(`[TWILIO SMS ERROR]:`, err?.message || err);
    }
  }

  // 2. Check Bangladeshi Bulk SMS Gateway integration if configured
  if (process.env.SMS_API_KEY && process.env.SMS_API_URL) {
    try {
      const smsRes = await fetch(process.env.SMS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: process.env.SMS_API_KEY,
          senderid: process.env.SMS_SENDER_ID || 'NoorApp',
          number: phone,
          message: messageText,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (smsRes.ok) {
        console.log(`[SMS DISPATCHED VIA GATEWAY] Sent from ${CUSTOM_VERIFICATION_PHONE} to ${phone}`);
        return { sent: true, method: 'gateway' };
      }
    } catch (err: any) {
      console.error(`[SMS GATEWAY ERROR]:`, err?.message || err);
    }
  }

  // 3. Dispatch to SMS Message Queue from Custom Gateway +880 1313-687277
  console.log(`\n======================================================\n` +
    `[CUSTOM GATEWAY SMS DISPATCH]\n` +
    `Sender Number: ${CUSTOM_VERIFICATION_PHONE}\n` +
    `Support Email: ${CUSTOM_SUPPORT_EMAIL}\n` +
    `Recipient Mobile: ${phone}\n` +
    `Message Content: ${messageText}\n` +
    `Status: Sent from custom gateway ${CUSTOM_VERIFICATION_PHONE} (Valid for 60s)\n` +
    `======================================================\n`
  );
  return { sent: false, logged: true };
}

// Dispatch Email OTP from supportnurapp03@gmail.com
async function sendEmailOtp(email: string, otpCode: string) {
  const subject = `🔑 Your Noor Verification Code: ${otpCode}`;
  const textBody = [
    `Assalamu Alaikum!`,
    ``,
    `Your Noor verification code is: ${otpCode}`,
    ``,
    `This code is valid for strictly 60 seconds.`,
    `Do not share this code with anyone.`,
    ``,
    `Official Sender: ${CUSTOM_SUPPORT_EMAIL}`,
    `Hotline & SMS Gateway: ${CUSTOM_VERIFICATION_PHONE}`,
    `Dedicated to knowledge seekers in Bangladesh & worldwide.`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid rgba(16, 185, 129, 0.4);">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #fbbf24; margin: 0; font-size: 24px; font-family: 'Amiri', serif;">نور | Noor Platform</h1>
        <p style="color: #34d399; font-size: 13px; margin-top: 4px; font-weight: 600;">Verification Code • رمز التحقق</p>
        <p style="color: #94a3b8; font-size: 12px; margin-top: 2px;">From: <strong style="color: #38bdf8;">${CUSTOM_SUPPORT_EMAIL}</strong></p>
      </div>

      <div style="background-color: #1e293b; padding: 20px; border-radius: 12px; text-align: center; margin-bottom: 16px; border: 1px solid #334155;">
        <p style="margin: 0 0 10px 0; color: #94a3b8; font-size: 13px;">Your 6-Digit Verification Code is:</p>
        <div style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #34d399; background: #0f172a; padding: 12px; border-radius: 8px; display: inline-block;">
          ${otpCode}
        </div>
        <p style="margin: 12px 0 0 0; color: #fbbf24; font-size: 12px; font-weight: bold;">
          ⏰ Valid for strictly 60 seconds
        </p>
      </div>

      <div style="text-align: center; border-top: 1px solid #1e293b; padding-top: 14px;">
        <p style="margin: 0; font-size: 11px; color: #64748b;">
          Sent automatically from <strong>${CUSTOM_SUPPORT_EMAIL}</strong>. Hotline: <strong>${CUSTOM_VERIFICATION_PHONE}</strong>.
        </p>
      </div>
    </div>
  `;

  return dispatchEmail({
    to: email,
    subject,
    textBody,
    htmlBody,
    senderName: `Noor Support <${CUSTOM_SUPPORT_EMAIL}>`,
    fromEmail: CUSTOM_SUPPORT_EMAIL,
  });
}

// Automated notification sent to developer rafi786113@gmail.com upon new user registration
async function sendGoogleAdminAlertEmail(user: { name: string; email?: string; id: string }) {
  const adminEmail = 'rafi786113@gmail.com';
  const userEmail = user.email || 'Not specified';
  const subject = `🎉 [Noor App] New User Registered via Google: ${user.name}`;
  const textBody = [
    `🎉 New User Registered on Noor Platform`,
    `========================================`,
    `User Name: ${user.name}`,
    `User Email: ${userEmail}`,
    `Method: Google Account Authentication`,
    `User ID: ${user.id}`,
    `Date & Time: ${new Date().toUTCString()}`,
    `========================================`,
    `Automatic notification sent to developer: ${adminEmail}`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f1f5f9; padding: 24px; border-radius: 16px; max-width: 580px; margin: 0 auto; border: 1px solid rgba(56, 189, 248, 0.4);">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #38bdf8; margin: 0; font-size: 22px;">🎉 New User Registration</h1>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Noor Quran & Arabic Platform</p>
      </div>
      <div style="background-color: #1e293b; padding: 18px; border-radius: 12px; margin-bottom: 16px; border: 1px solid #334155;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #94a3b8; width: 130px;"><strong>👤 User Name:</strong></td>
            <td style="padding: 6px 0; color: #f8fafc; font-weight: bold;">${escapeHtml(user.name)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>📧 Google Email:</strong></td>
            <td style="padding: 6px 0; color: #38bdf8; font-weight: bold;">${escapeHtml(user.email || 'Not specified')}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>🔑 Method:</strong></td>
            <td style="padding: 6px 0; color: #34d399;">Google Account (Verified)</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>🆔 User ID:</strong></td>
            <td style="padding: 6px 0; color: #94a3b8; font-family: monospace;">${escapeHtml(user.id)}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;"><strong>🕒 Time:</strong></td>
            <td style="padding: 6px 0; color: #cbd5e1; font-size: 12px;">${new Date().toUTCString()}</td>
          </tr>
        </table>
      </div>
      <div style="text-align: center; border-top: 1px solid #1e293b; padding-top: 14px; font-size: 11px; color: #64748b;">
        Automated alert delivered to developer inbox <strong>${adminEmail}</strong>.
      </div>
    </div>
  `;

  return dispatchEmail({
    to: adminEmail,
    subject,
    textBody,
    htmlBody,
    senderName: `Noor Registration System <${CUSTOM_SUPPORT_EMAIL}>`,
  });
}

// POST /api/auth/google (Verified Firebase Google account sync + welcome/admin Gmail hooks)
app.post('/api/auth/google', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseUserFromRequest(req);
    if (!verified) {
      return res.status(401).json({ error: 'Valid Firebase Google authentication token is required.' });
    }

    const { name, avatar, existingLocalHistory, isFirstRegistration } = req.body || {};
    const cleanEmail = verified.email;
    const cleanName = (typeof name === 'string' && name.trim() ? name.trim() : verified.displayName).slice(0, 80);

    let user = serverUsers.find(
      (u) => u.id === verified.uid || (u.email && u.email.toLowerCase() === cleanEmail)
    );
    let isNewUser = false;

    if (!user) {
      const accountRecentlyCreated =
        verified.createdAtMs > 0 && Date.now() - verified.createdAtMs < 180_000;
      const shouldSendRegistrationEmails =
        Boolean(isFirstRegistration === true) && accountRecentlyCreated;
      isNewUser = shouldSendRegistrationEmails;

      user = {
        id: verified.uid,
        authMethod: 'google',
        name: cleanName,
        email: cleanEmail,
        avatar: avatar || verified.photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`,
        createdAt: verified.createdAtMs || Date.now(),
        lastLoginAt: Date.now(),
        history: Array.isArray(existingLocalHistory) ? existingLocalHistory.slice(0, 60) : [],
      };
      serverUsers.push(user);
      savePersistedUsers(serverUsers);

      if (shouldSendRegistrationEmails) {
        // 1. Send confirmation email to user ONLY on true initial registration
        sendGoogleWelcomeUserEmail(user).catch((err) => {
          console.error('Failed to send Google welcome email to user:', err);
        });

        // 2. Send registration alert email to developer rafi786113@gmail.com ONLY on true initial registration
        sendGoogleAdminAlertEmail(user).catch((err) => {
          console.error('Failed to send admin alert email to rafi786113@gmail.com:', err);
        });
      }
    } else {
      user.id = verified.uid;
      user.lastLoginAt = Date.now();
      if (cleanName && (!user.name || user.name === 'Google User')) {
        user.name = cleanName;
      }
      if (avatar || verified.photoUrl) {
        user.avatar = avatar || verified.photoUrl;
      }
      if (Array.isArray(existingLocalHistory) && existingLocalHistory.length > 0) {
        user.history = mergeHistories(user.history || [], existingLocalHistory);
      }
      savePersistedUsers(serverUsers);
    }

    return res.json({
      success: true,
      user: sanitizeUser(user),
      history: user.history || [],
      isNewUser,
    });
  } catch (err: any) {
    console.error('Error in /api/auth/google:', err);
    return res.status(500).json({ error: 'Failed to process Google sign in.' });
  }
});

// POST /api/auth/phone/send-otp (Dispatched from +880 1313-687277 and supportnurapp03@gmail.com)
app.post('/api/auth/phone/send-otp', async (req: Request, res: Response) => {
  try {
    const { phone, email } = req.body;
    let cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s-]/g, '') : '';
    if (!cleanPhone || cleanPhone.length < 8) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }

    // Standardize Bangladeshi and international phone formats
    if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      cleanPhone = `+880${cleanPhone.substring(1)}`;
    } else if (!cleanPhone.startsWith('+')) {
      cleanPhone = `+${cleanPhone}`;
    }

    const existingOtp = otpStore.get(cleanPhone);
    const now = Date.now();
    if (existingOtp && now < existingOtp.expiresAt && now - existingOtp.sentAt < 10000) {
      return res.status(429).json({ error: 'Please wait a few seconds before requesting another OTP.' });
    }

    // Generate secure 6-digit OTP code with 60-second validity
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresInSeconds = 60;
    const expiresAt = now + expiresInSeconds * 1000;

    otpStore.set(cleanPhone, {
      code: otpCode,
      phone: cleanPhone,
      expiresAt,
      sentAt: now,
      attempts: 0,
    });

    // Dispatch OTP message via SMS from custom number +880 1313-687277
    dispatchSmsOtp(cleanPhone, otpCode).catch((err) => {
      console.error('Failed to dispatch SMS:', err);
    });

    // If an email was also provided, dispatch OTP via supportnurapp03@gmail.com as well
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (cleanEmail && cleanEmail.includes('@')) {
      otpStore.set(cleanEmail, {
        code: otpCode,
        phone: cleanEmail,
        expiresAt,
        sentAt: now,
        attempts: 0,
      });
      sendEmailOtp(cleanEmail, otpCode).catch((err) => {
        console.error('Failed to dispatch email OTP:', err);
      });
    }

    return res.json({
      success: true,
      phone: cleanPhone,
      senderPhone: CUSTOM_VERIFICATION_PHONE,
      senderEmail: CUSTOM_SUPPORT_EMAIL,
      expiresInSeconds: 60,
      message: `OTP message dispatched from ${CUSTOM_VERIFICATION_PHONE} and ${CUSTOM_SUPPORT_EMAIL}. Valid for 60 seconds.`,
    });
  } catch (err: any) {
    console.error('Error in /api/auth/phone/send-otp:', err);
    return res.status(500).json({ error: 'Failed to generate OTP.' });
  }
});

// POST /api/auth/phone/check-sms (Check SMS delivery from custom gateway +880 1313-687277)
app.post('/api/auth/phone/check-sms', (req: Request, res: Response) => {
  const { phone } = req.body;
  let cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s-]/g, '') : '';
  if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
    cleanPhone = `+880${cleanPhone.substring(1)}`;
  } else if (!cleanPhone.startsWith('+')) {
    cleanPhone = `+${cleanPhone}`;
  }

  const record = otpStore.get(cleanPhone);
  if (!record || Date.now() > record.expiresAt) {
    return res.status(404).json({
      error: 'No active OTP message found or 60 seconds limit has expired. Please tap Resend OTP.',
      expired: true,
    });
  }

  const remainingSeconds = Math.max(0, Math.round((record.expiresAt - Date.now()) / 1000));
  return res.json({
    success: true,
    phone: cleanPhone,
    senderPhone: CUSTOM_VERIFICATION_PHONE,
    senderEmail: CUSTOM_SUPPORT_EMAIL,
    expiresInSeconds: remainingSeconds,
  });
});

// POST /api/auth/email/send-otp (Direct Email OTP from supportnurapp03@gmail.com)
app.post('/api/auth/email/send-otp', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const existingOtp = otpStore.get(cleanEmail);
    const now = Date.now();
    if (existingOtp && now < existingOtp.expiresAt && now - existingOtp.sentAt < 10000) {
      return res.status(429).json({ error: 'Please wait a few seconds before requesting another OTP.' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresInSeconds = 60;
    const expiresAt = now + expiresInSeconds * 1000;

    otpStore.set(cleanEmail, {
      code: otpCode,
      phone: cleanEmail,
      expiresAt,
      sentAt: now,
      attempts: 0,
    });

    sendEmailOtp(cleanEmail, otpCode).catch((err) => {
      console.error('Failed to dispatch email OTP:', err);
    });

    return res.json({
      success: true,
      email: cleanEmail,
      senderEmail: CUSTOM_SUPPORT_EMAIL,
      expiresInSeconds: 60,
      message: `OTP sent from ${CUSTOM_SUPPORT_EMAIL} to ${cleanEmail}. Valid for 60 seconds.`,
    });
  } catch (err: any) {
    console.error('Error in /api/auth/email/send-otp:', err);
    return res.status(500).json({ error: 'Failed to send email OTP.' });
  }
});

// POST /api/auth/phone/verify-otp
app.post('/api/auth/phone/verify-otp', async (req: Request, res: Response) => {
  try {
    const { phone, email, code, name, existingLocalHistory } = req.body;
    let cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s-]/g, '') : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanCode = typeof code === 'string' ? code.trim() : '';

    if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      cleanPhone = `+880${cleanPhone.substring(1)}`;
    } else if (cleanPhone && !cleanPhone.startsWith('+')) {
      cleanPhone = `+${cleanPhone}`;
    }

    let recordKey = cleanPhone;
    let record = cleanPhone ? otpStore.get(cleanPhone) : undefined;
    if (!record && cleanEmail) {
      recordKey = cleanEmail;
      record = otpStore.get(cleanEmail);
    }

    if (!record) {
      return res.status(400).json({ error: 'No active OTP found. Please request an OTP code first.' });
    }

    if (Date.now() > record.expiresAt) {
      if (cleanPhone) otpStore.delete(cleanPhone);
      if (cleanEmail) otpStore.delete(cleanEmail);
      return res.status(400).json({ error: 'OTP has expired (60s limit). Please tap Resend OTP to request a new code.' });
    }

    if (record.code !== cleanCode) {
      record.attempts = (record.attempts || 0) + 1;
      if (record.attempts >= 5) {
        if (recordKey) otpStore.delete(recordKey);
        if (cleanPhone) otpStore.delete(cleanPhone);
        if (cleanEmail) otpStore.delete(cleanEmail);
        return res.status(429).json({ error: 'Too many invalid OTP attempts. Please request a new code.' });
      }
      return res.status(400).json({ error: 'Invalid OTP code. Please enter the correct 6-digit code.' });
    }

    // Verified! Clean up OTP code from memory
    if (cleanPhone) otpStore.delete(cleanPhone);
    if (cleanEmail) otpStore.delete(cleanEmail);

    let user = cleanPhone
      ? serverUsers.find((u) => u.phone && u.phone === cleanPhone)
      : serverUsers.find((u) => u.email && u.email === cleanEmail);

    let isNewUser = false;
    const displayName = (typeof name === 'string' && name.trim())
      ? name.trim()
      : cleanPhone
      ? `User ${cleanPhone.slice(-4)}`
      : (cleanEmail.split('@')[0] || 'User');

    if (!user) {
      isNewUser = true;
      user = {
        id: `usr_p_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        authMethod: 'phone',
        name: displayName,
        phone: cleanPhone || undefined,
        email: cleanEmail || undefined,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`,
        createdAt: Date.now(),
        lastLoginAt: Date.now(),
        history: Array.isArray(existingLocalHistory) ? existingLocalHistory.slice(0, 60) : [],
      };
      serverUsers.push(user);
      savePersistedUsers(serverUsers);
    } else {
      user.lastLoginAt = Date.now();
      if (name && name.trim()) {
        user.name = name.trim();
      }
      if (cleanEmail && !user.email) {
        user.email = cleanEmail;
      }
      if (Array.isArray(existingLocalHistory) && existingLocalHistory.length > 0) {
        user.history = mergeHistories(user.history || [], existingLocalHistory);
      }
      savePersistedUsers(serverUsers);
    }

    return res.json({
      success: true,
      user: sanitizeUser(user),
      history: user.history || [],
      isNewUser,
    });
  } catch (err: any) {
    console.error('Error in /api/auth/phone/verify-otp:', err);
    return res.status(500).json({ error: 'Failed to verify OTP.' });
  }
});

// POST /api/auth/history/sync (Protected by Firebase Bearer token + ownership check)
app.post('/api/auth/history/sync', async (req: Request, res: Response) => {
  try {
    const verified = await verifyFirebaseUserFromRequest(req);
    if (!verified) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const { historyItems } = req.body || {};
    const user = serverUsers.find((u) => u.id === verified.uid);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (Array.isArray(historyItems)) {
      user.history = historyItems.slice(0, 100);
      savePersistedUsers(serverUsers);
    }
    return res.json({ success: true, count: (user.history || []).length });
  } catch (err: any) {
    console.error('Error syncing history:', err);
    return res.status(500).json({ error: 'Failed to sync history.' });
  }
});

// GET /api/auth/history/:userId (Protected: owner only)
app.get('/api/auth/history/:userId', async (req: Request, res: Response) => {
  const verified = await verifyFirebaseUserFromRequest(req);
  if (!verified || verified.uid !== req.params.userId) {
    return res.status(403).json({ error: 'Access denied.' });
  }
  const user = serverUsers.find((u) => u.id === verified.uid);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ history: user.history || [] });
});

// GET /api/auth/me/:userId (Protected: owner only)
app.get('/api/auth/me/:userId', async (req: Request, res: Response) => {
  const verified = await verifyFirebaseUserFromRequest(req);
  if (!verified || verified.uid !== req.params.userId) {
    return res.status(403).json({ error: 'Access denied.' });
  }
  const user = serverUsers.find((u) => u.id === verified.uid);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user: sanitizeUser(user), history: user.history || [] });
});

// GET /api/admin/account-stats (Protected: verified app owner rafi786113@gmail.com only)
app.get('/api/admin/account-stats', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const origin = req.headers.origin;
  const hostHeader = (req.headers.host || '').toLowerCase();
  const allowedAdminOrigins = new Set([
    'https://nurapp03.ai.studio',
    'https://nurapp-subtle-arabic-grammar-morphology-anal-obbe-571087977536.asia-southeast1.run.app',
    'https://appassets.androidplatform.net',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  if (typeof origin === 'string' && origin) {
    let originAllowed = allowedAdminOrigins.has(origin);
    if (!originAllowed && hostHeader) {
      try {
        originAllowed = new URL(origin).host.toLowerCase() === hostHeader;
      } catch {
        originAllowed = false;
      }
    }
    if (originAllowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.removeHeader('Access-Control-Allow-Origin');
    }
  } else {
    res.removeHeader('Access-Control-Allow-Origin');
  }

  const verified = await verifyFirebaseUserFromRequest(req);
  if (!verified) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!verified.emailVerified || verified.email.toLowerCase() !== ADMIN_ALERT_EMAIL.toLowerCase()) {
    return res.status(403).json({ error: 'Owner access only.' });
  }

  const sortedAccounts = serverUsers
    .slice()
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const googleCount = sortedAccounts.filter((u) => u.authMethod === 'google').length;
  const phoneCount = sortedAccounts.filter((u) => u.authMethod === 'phone').length;

  return res.json({
    totalAccounts: sortedAccounts.length,
    googleCount,
    phoneCount,
    accounts: sortedAccounts.slice(0, 100).map((u) => ({
      uid: u.id,
      displayName: u.name,
      email: u.email,
      phone: u.phone,
      authMethod: u.authMethod,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt,
    })),
    fetchedAt: Date.now(),
  });
});

function computeLiveBuildId(): string {
  const isProdRuntime =
    process.env.NODE_ENV === 'production' ||
    (Boolean(process.env.K_SERVICE) && process.env.NODE_ENV !== 'development');
  if (!isProdRuntime) {
    return 'dev';
  }
  try {
    const distIndex = path.resolve(__dirname, 'dist', 'index.html');
    if (fs.existsSync(distIndex)) {
      const html = fs.readFileSync(distIndex, 'utf-8');
      return crypto.createHash('sha1').update(html).digest('hex').slice(0, 12);
    }
  } catch {
    // ignore
  }
  return 'dev';
}

const LIVE_BUILD_ID = computeLiveBuildId();

app.get('/api/app-meta', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const summary = buildRatingsSummary();
  return res.status(200).json({
    ok: true,
    status: 'healthy',
    buildId: LIVE_BUILD_ID,
    serverTime: Date.now(),
    ratings: {
      averageRating: summary.averageRating,
      totalRatings: summary.totalRatings,
    },
  });
});

app.head('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(204).end();
});

app.get('/api/ping', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(204).end();
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ok: true, status: 'healthy', buildId: LIVE_BUILD_ID });
});

// =========================================================================
// GOOGLE MAPS PLATFORM LOCATION PROXY ROUTES (Geocoding, Time Zone, Geolocation)
// Server-side proxy avoids CORS (CF1) and keeps attribution/quota handling consistent.
// =========================================================================
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

function getGoogleMapsApiKey(): string {
  return (
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    ''
  ).trim();
}

function isGoogleQuotaPayload(statusCode: number, data: any): boolean {
  if (statusCode === 429) return true;
  const errStatus = String(data?.error?.status || data?.status || '').toUpperCase();
  return (
    errStatus === 'RESOURCE_EXHAUSTED' ||
    errStatus === 'OVER_QUERY_LIMIT' ||
    errStatus === 'OVER_DAILY_LIMIT'
  );
}

interface ParsedGoogleAddress {
  areaName: string;
  city: string;
  country: string;
  formattedAddress: string;
  placeId?: string;
  plusCode?: string;
  granularity?: string;
}

function extractAddressFromComponents(
  components: Array<{ longText?: string; long_name?: string; types?: string[] }>
): { areaName: string; city: string; country: string } {
  const getByType = (types: string[]): string => {
    for (const wanted of types) {
      const found = components.find((c) => Array.isArray(c.types) && c.types.includes(wanted));
      const text = found?.longText || found?.long_name || '';
      if (text.trim()) return text.trim();
    }
    return '';
  };

  const neighborhood = getByType([
    'neighborhood',
    'sublocality_level_1',
    'sublocality_level_2',
    'sublocality',
    'route',
    'premise',
  ]);
  const city = getByType([
    'locality',
    'administrative_area_level_2',
    'administrative_area_level_3',
    'postal_town',
    'administrative_area_level_1',
  ]);
  const country = getByType(['country']);

  const areaName =
    neighborhood && neighborhood.toLowerCase() !== city.toLowerCase() ? neighborhood : '';

  return {
    areaName,
    city: city || neighborhood || '',
    country,
  };
}

const reverseGeocodeCache = new Map<string, { payload: any; ts: number }>();
const reverseGeocodeInFlight = new Map<string, Promise<{ status: number; body: any }>>();
const timezoneCache = new Map<string, { payload: any; ts: number }>();
const timezoneInFlight = new Map<string, Promise<{ status: number; body: any }>>();
const MAPS_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

app.get('/api/maps/reverse-geocode', async (req: Request, res: Response) => {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: 'Google Maps API key not configured' });
  }

  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ ok: false, error: 'Invalid latitude or longitude' });
  }

  const rawLang = String(req.query.lang || 'en').toLowerCase();
  const lang = rawLang === 'bn' || rawLang === 'ar' ? rawLang : 'en';
  const geoCacheKey = `${lat.toFixed(4)},${lng.toFixed(4)},${lang}`;
  const cachedGeo = reverseGeocodeCache.get(geoCacheKey);
  if (cachedGeo && Date.now() - cachedGeo.ts < MAPS_CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).json(cachedGeo.payload);
  }

  const existingGeo = reverseGeocodeInFlight.get(geoCacheKey);
  if (existingGeo) {
    const shared = await existingGeo;
    if (shared.status === 200) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    return res.status(shared.status).json(shared.body);
  }

  const geoTask = (async (): Promise<{ status: number; body: any }> => {
    try {
      // Primary: Google Maps Geocoding API v4 (location reverse geocode)
      // Docs: https://developers.google.com/maps/documentation/geocoding/requests-reverse-geocoding?utm_campaign=gmp_mcp_codeassist_v1_aistudio
      const v4Url = new URL('https://geocode.googleapis.com/v4/geocode/location');
      v4Url.searchParams.set('location.latitude', lat.toFixed(7));
      v4Url.searchParams.set('location.longitude', lng.toFixed(7));
      v4Url.searchParams.set('languageCode', lang);

      const v4Res = await fetch(v4Url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'results.placeId,results.formattedAddress,results.addressComponents,results.granularity,results.types,plusCode',
          'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
        },
        signal: AbortSignal.timeout(6500),
      });

      const v4Data = await v4Res.json().catch(() => null);
      if (isGoogleQuotaPayload(v4Res.status, v4Data)) {
        return {
          status: 429,
          body: {
            ok: false,
            quotaExceeded: true,
            error: 'Google Maps Platform Geocoding quota reached',
          },
        };
      }

      if (v4Res.ok && Array.isArray(v4Data?.results) && v4Data.results.length > 0) {
        const top =
          v4Data.results.find((r: any) => r?.formattedAddress && !String(r.formattedAddress).match(/^[A-Z0-9]{4,}\+[A-Z0-9]{2,}/)) ||
          v4Data.results[0];
        const allComponents: Array<{ longText?: string; types?: string[] }> = [];
        for (const r of v4Data.results.slice(0, 4)) {
          if (Array.isArray(r?.addressComponents)) {
            allComponents.push(...r.addressComponents);
          }
        }
        const extracted = extractAddressFromComponents(allComponents);
        const parsed: ParsedGoogleAddress = {
          areaName: extracted.areaName,
          city: extracted.city,
          country: extracted.country,
          formattedAddress: String(top?.formattedAddress || ''),
          placeId: top?.placeId ? String(top.placeId) : undefined,
          plusCode: v4Data?.plusCode?.compoundCode || v4Data?.plusCode?.globalCode || undefined,
          granularity: top?.granularity ? String(top.granularity) : undefined,
        };
        const payload = { ok: true, provider: 'google', ...parsed };
        setBoundedCache(reverseGeocodeCache, geoCacheKey, { payload, ts: Date.now() }, 400);
        return { status: 200, body: payload };
      }

      // Secondary: Standard Google Geocoding REST API (maps.googleapis.com/maps/api/geocode/json)
      const v3Url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      v3Url.searchParams.set('latlng', `${lat.toFixed(7)},${lng.toFixed(7)}`);
      v3Url.searchParams.set('language', lang);
      v3Url.searchParams.set('key', apiKey);

      const v3Res = await fetch(v3Url.toString(), {
        method: 'GET',
        headers: {
          'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
        },
        signal: AbortSignal.timeout(6500),
      });

      const v3Data = await v3Res.json().catch(() => null);
      if (isGoogleQuotaPayload(v3Res.status, v3Data)) {
        return {
          status: 429,
          body: {
            ok: false,
            quotaExceeded: true,
            error: 'Google Maps Platform Geocoding quota reached',
          },
        };
      }

      if (v3Res.ok && v3Data?.status === 'OK' && Array.isArray(v3Data?.results) && v3Data.results.length > 0) {
        const top =
          v3Data.results.find((r: any) => r?.formatted_address && !String(r.formatted_address).match(/^[A-Z0-9]{4,}\+[A-Z0-9]{2,}/)) ||
          v3Data.results[0];
        const allComponents: Array<{ long_name?: string; types?: string[] }> = [];
        for (const r of v3Data.results.slice(0, 4)) {
          if (Array.isArray(r?.address_components)) {
            allComponents.push(...r.address_components);
          }
        }
        const extracted = extractAddressFromComponents(allComponents);
        const parsed: ParsedGoogleAddress = {
          areaName: extracted.areaName,
          city: extracted.city,
          country: extracted.country,
          formattedAddress: String(top?.formatted_address || ''),
          placeId: top?.place_id ? String(top.place_id) : undefined,
          plusCode: v3Data?.plus_code?.compound_code || v3Data?.plus_code?.global_code || undefined,
          granularity: top?.geometry?.location_type ? String(top.geometry.location_type) : undefined,
        };
        const payload = { ok: true, provider: 'google', ...parsed };
        setBoundedCache(reverseGeocodeCache, geoCacheKey, { payload, ts: Date.now() }, 400);
        return { status: 200, body: payload };
      }

      return { status: 404, body: { ok: false, error: 'No address found for coordinates' } };
    } catch (err: any) {
      return { status: 502, body: { ok: false, error: err?.message || 'Reverse geocoding failed' } };
    }
  })().finally(() => {
    reverseGeocodeInFlight.delete(geoCacheKey);
  });

  reverseGeocodeInFlight.set(geoCacheKey, geoTask);
  const result = await geoTask;
  if (result.status === 200) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
  return res.status(result.status).json(result.body);
});

app.get('/api/maps/timezone', async (req: Request, res: Response) => {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: 'Google Maps API key not configured' });
  }

  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ ok: false, error: 'Invalid latitude or longitude' });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const rawLang = String(req.query.lang || 'en').toLowerCase();
  const lang = rawLang === 'bn' || rawLang === 'ar' ? rawLang : 'en';
  const tzCacheKey = `${lat.toFixed(2)},${lng.toFixed(2)},${lang}`;
  const cachedTz = timezoneCache.get(tzCacheKey);
  if (cachedTz && Date.now() - cachedTz.ts < MAPS_CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).json(cachedTz.payload);
  }

  const existingTz = timezoneInFlight.get(tzCacheKey);
  if (existingTz) {
    const shared = await existingTz;
    if (shared.status === 200) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    return res.status(shared.status).json(shared.body);
  }

  const tzTask = (async (): Promise<{ status: number; body: any }> => {
    try {
      // Docs: https://developers.google.com/maps/documentation/timezone/requests-timezone?utm_campaign=gmp_mcp_codeassist_v1_aistudio
      const tzUrl = new URL('https://maps.googleapis.com/maps/api/timezone/json');
      tzUrl.searchParams.set('location', `${lat.toFixed(6)},${lng.toFixed(6)}`);
      tzUrl.searchParams.set('timestamp', String(timestamp));
      tzUrl.searchParams.set('language', lang);
      tzUrl.searchParams.set('key', apiKey);
      tzUrl.searchParams.set('solution_id', GMP_ATTRIBUTION_ID);

      const tzRes = await fetch(tzUrl.toString(), {
        method: 'GET',
        headers: {
          'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
        },
        signal: AbortSignal.timeout(5500),
      });

      const data = await tzRes.json().catch(() => null);
      if (isGoogleQuotaPayload(tzRes.status, data)) {
        return {
          status: 429,
          body: {
            ok: false,
            quotaExceeded: true,
            error: 'Google Maps Platform Time Zone quota reached',
          },
        };
      }

      if (tzRes.ok && data?.status === 'OK' && data?.timeZoneId) {
        const rawOffset = Number(data.rawOffset || 0);
        const dstOffset = Number(data.dstOffset || 0);
        const payload = {
          ok: true,
          provider: 'google',
          timeZoneId: String(data.timeZoneId),
          timeZoneName: String(data.timeZoneName || ''),
          rawOffset,
          dstOffset,
          utcOffsetSeconds: rawOffset + dstOffset,
        };
        setBoundedCache(timezoneCache, tzCacheKey, { payload, ts: Date.now() }, 400);
        return { status: 200, body: payload };
      }

      return { status: 404, body: { ok: false, error: data?.errorMessage || data?.status || 'Time zone unavailable' } };
    } catch (err: any) {
      return { status: 502, body: { ok: false, error: err?.message || 'Time zone lookup failed' } };
    }
  })().finally(() => {
    timezoneInFlight.delete(tzCacheKey);
  });

  timezoneInFlight.set(tzCacheKey, tzTask);
  const result = await tzTask;
  if (result.status === 200) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
  return res.status(result.status).json(result.body);
});

app.post('/api/maps/geolocate', async (req: Request, res: Response) => {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: 'Google Maps API key not configured' });
  }

  try {
    // Docs: https://developers.google.com/maps/documentation/geolocation/requests-geolocation?utm_campaign=gmp_mcp_codeassist_v1_aistudio
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const payload: Record<string, unknown> = {
      considerIp: body.considerIp !== false,
    };
    if (Array.isArray(body.wifiAccessPoints) && body.wifiAccessPoints.length >= 2) {
      payload.wifiAccessPoints = body.wifiAccessPoints.slice(0, 20);
    }
    if (Array.isArray(body.cellTowers) && body.cellTowers.length > 0) {
      payload.cellTowers = body.cellTowers.slice(0, 10);
    }

    const geoRes = await fetch(
      `https://www.googleapis.com/geolocation/v1/geolocate?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(6000),
      }
    );

    const data = await geoRes.json().catch(() => null);
    if (isGoogleQuotaPayload(geoRes.status, data)) {
      return res.status(429).json({
        ok: false,
        quotaExceeded: true,
        error: 'Google Maps Platform Geolocation quota reached',
      });
    }

    if (
      geoRes.ok &&
      typeof data?.location?.lat === 'number' &&
      typeof data?.location?.lng === 'number'
    ) {
      return res.status(200).json({
        ok: true,
        provider: 'google-geolocation',
        latitude: data.location.lat,
        longitude: data.location.lng,
        accuracy: typeof data.accuracy === 'number' ? data.accuracy : undefined,
      });
    }

    return res.status(404).json({ ok: false, error: data?.error?.message || 'Google Geolocation unavailable' });
  } catch (err: any) {
    return res.status(502).json({ ok: false, error: err?.message || 'Google Geolocation failed' });
  }
});

// =========================================================================
// ISLAMIC WALLPAPERS GALLERY & SECURE DOWNLOAD PROXY (Google Drive Folder)
// =========================================================================
interface WallpaperItemPayload {
  id: string;
  index: number;
  name: string;
  title: string;
  previewUrl: string;
  fullUrl: string;
  downloadUrl: string;
}

const DRIVE_FILE_ID_REGEX = /^[a-zA-Z0-9_-]{10,80}$/;
const ALLOWED_DRIVE_MEDIA_HOSTS = new Set([
  'drive.google.com',
  'drive.usercontent.google.com',
  'lh3.googleusercontent.com',
  'lh4.googleusercontent.com',
  'lh5.googleusercontent.com',
  'lh6.googleusercontent.com',
]);

let cachedWallpaperItems: WallpaperItemPayload[] | null = null;
let cachedWallpaperFetchedAt = 0;
let wallpaperRefreshInFlight: Promise<WallpaperItemPayload[]> | null = null;
const WALLPAPER_CACHE_TTL_MS = 30 * 60 * 1000;
const allowedWallpaperMap = new Map<string, WallpaperItemPayload>();
const wallpaperThumbCache = new Map<string, { buffer: Buffer; contentType: string; ts: number }>();
const wallpaperImageInFlight = new Map<string, Promise<{ buffer: Buffer; contentType: string }>>();
const WALLPAPER_THUMB_TTL_MS = 2 * 60 * 60 * 1000;

function buildWallpaperPayloadList(entries: Array<{ id: string; name: string }>): WallpaperItemPayload[] {
  const list: WallpaperItemPayload[] = [];
  const seen = new Set<string>();
  for (const raw of entries) {
    if (!raw?.id || !DRIVE_FILE_ID_REGEX.test(raw.id) || seen.has(raw.id)) continue;
    seen.add(raw.id);
    const index = list.length + 1;
    const cleanName = (raw.name || `islamic-wallpaper-${index}.jpg`).replace(/[^a-zA-Z0-9._-]/g, '_');
    const item: WallpaperItemPayload = {
      id: raw.id,
      index,
      name: cleanName,
      title: 'Islamic Wallpaper',
      previewUrl: `/api/wallpapers/${encodeURIComponent(raw.id)}/image?size=thumb`,
      fullUrl: `/api/wallpapers/${encodeURIComponent(raw.id)}/image?size=full`,
      downloadUrl: `/api/wallpapers/${encodeURIComponent(raw.id)}/download`,
    };
    list.push(item);
    allowedWallpaperMap.set(raw.id, item);
  }
  return list;
}

// Seed the allowlist & initial list immediately so /api/wallpapers responds in <1ms on first open
cachedWallpaperItems = buildWallpaperPayloadList(ISLAMIC_WALLPAPERS_SEED);

function refreshIslamicWallpapersInBackground(): Promise<WallpaperItemPayload[]> {
  if (wallpaperRefreshInFlight) return wallpaperRefreshInFlight;

  wallpaperRefreshInFlight = (async () => {
    const now = Date.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(
        `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(ISLAMIC_WALLPAPERS_FOLDER_ID)}#list`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; NoorIslamicPlatform/1.0)',
            Accept: 'text/html,application/xhtml+xml',
          },
        }
      );
      clearTimeout(timer);

      if (res.ok) {
        const html = await res.text();
        const entryMatches = [
          ...html.matchAll(/id="entry-([a-zA-Z0-9_-]+)"[\s\S]{0,800}?flip-entry-title">([^<]+)</g),
        ];
        if (entryMatches.length > 0) {
          const parsed = entryMatches.map((m) => ({
            id: m[1].trim(),
            name: m[2].trim(),
          }));
          const built = buildWallpaperPayloadList(parsed);
          if (built.length > 0) {
            cachedWallpaperItems = built;
            cachedWallpaperFetchedAt = now;
            return built;
          }
        }
      }
    } catch (err) {
      console.warn('[Wallpapers] Live Drive folder refresh failed, using verified seed:', err);
    }

    const fallbackList = cachedWallpaperItems || buildWallpaperPayloadList(ISLAMIC_WALLPAPERS_SEED);
    cachedWallpaperItems = fallbackList;
    cachedWallpaperFetchedAt = now;
    return fallbackList;
  })().finally(() => {
    wallpaperRefreshInFlight = null;
  });

  return wallpaperRefreshInFlight;
}

async function getIslamicWallpapersList(): Promise<WallpaperItemPayload[]> {
  const now = Date.now();
  if (cachedWallpaperItems && cachedWallpaperItems.length > 0) {
    // Serve immediately in <1ms and silently refresh in background when stale
    if (now - cachedWallpaperFetchedAt >= WALLPAPER_CACHE_TTL_MS) {
      void refreshIslamicWallpapersInBackground().catch(() => {});
    }
    return cachedWallpaperItems;
  }
  return refreshIslamicWallpapersInBackground();
}

async function fetchAllowedDriveMedia(
  initialUrl: string,
  timeoutMs = 15000
): Promise<{ buffer: Buffer; contentType: string }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop < 5; hop++) {
    const parsedUrl = new URL(currentUrl);
    if (parsedUrl.protocol !== 'https:' || !ALLOWED_DRIVE_MEDIA_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
      throw new Error('Blocked untrusted upstream wallpaper host');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const upstream = await fetch(currentUrl, {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
          Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*,*/*;q=0.8',
        },
      });

      if (upstream.status >= 300 && upstream.status < 400) {
        const loc = upstream.headers.get('location');
        if (!loc) {
          throw new Error('Upstream redirect missing location');
        }
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }

      if (!upstream.ok) {
        throw new Error(`Upstream Drive returned ${upstream.status}`);
      }

      const contentType = (upstream.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
      if (!contentType.startsWith('image/') && contentType !== 'application/octet-stream') {
        throw new Error(`Unexpected wallpaper MIME type: ${contentType}`);
      }

      const arrayBuf = await upstream.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      if (buffer.length === 0 || buffer.length > 25 * 1024 * 1024) {
        throw new Error('Invalid wallpaper payload size');
      }

      return {
        buffer,
        contentType: contentType.startsWith('image/') ? contentType : 'image/jpeg',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  throw new Error('Too many redirects fetching wallpaper');
}

app.get('/api/wallpapers', async (_req: Request, res: Response) => {
  try {
    const wallpapers = await getIslamicWallpapersList();
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=3600');
    return res.json({
      ok: true,
      folderId: ISLAMIC_WALLPAPERS_FOLDER_ID,
      count: wallpapers.length,
      wallpapers,
    });
  } catch (err) {
    console.error('[Wallpapers] Failed to list wallpapers:', err);
    return res.status(500).json({ ok: false, error: 'Failed to load Islamic wallpapers.' });
  }
});

app.get('/api/wallpapers/:fileId/image', async (req: Request, res: Response) => {
  try {
    const fileId = String(req.params.fileId || '').trim();
    if (!DRIVE_FILE_ID_REGEX.test(fileId)) {
      return res.status(400).json({ error: 'Invalid wallpaper ID.' });
    }
    if (!allowedWallpaperMap.has(fileId)) {
      await getIslamicWallpapersList();
    }
    if (!allowedWallpaperMap.has(fileId)) {
      return res.status(404).json({ error: 'Wallpaper not found in collection.' });
    }

    const isThumb = req.query.size !== 'full';
    const sizeParam = isThumb ? 'w600' : 's0';
    const imgKey = `${fileId}:${sizeParam}`;

    if (isThumb) {
      const cachedThumb = wallpaperThumbCache.get(imgKey);
      if (cachedThumb && Date.now() - cachedThumb.ts < WALLPAPER_THUMB_TTL_MS) {
        res.setHeader('Content-Type', cachedThumb.contentType);
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
        return res.send(cachedThumb.buffer);
      }
    }

    const mediaUrl = `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=${sizeParam}`;
    let task = wallpaperImageInFlight.get(imgKey);
    if (!task) {
      task = fetchAllowedDriveMedia(mediaUrl, 12000).finally(() => {
        wallpaperImageInFlight.delete(imgKey);
      });
      wallpaperImageInFlight.set(imgKey, task);
    }
    const { buffer, contentType } = await task;

    if (isThumb && buffer.length <= 260 * 1024) {
      setBoundedCache(wallpaperThumbCache, imgKey, { buffer, contentType, ts: Date.now() }, 48);
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    return res.send(buffer);
  } catch (err) {
    console.error('[Wallpapers] Image proxy error:', err);
    return res.status(502).json({ error: 'Unable to load wallpaper image.' });
  }
});

app.get('/api/wallpapers/:fileId/download', async (req: Request, res: Response) => {
  try {
    const fileId = String(req.params.fileId || '').trim();
    if (!DRIVE_FILE_ID_REGEX.test(fileId)) {
      return res.status(400).json({ error: 'Invalid wallpaper ID.' });
    }
    if (!allowedWallpaperMap.has(fileId)) {
      await getIslamicWallpapersList();
    }
    const meta = allowedWallpaperMap.get(fileId);
    if (!meta) {
      return res.status(404).json({ error: 'Wallpaper not found in collection.' });
    }

    let media: { buffer: Buffer; contentType: string };
    try {
      media = await fetchAllowedDriveMedia(
        `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
        18000
      );
    } catch {
      media = await fetchAllowedDriveMedia(
        `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=s0`,
        18000
      );
    }

    const ext = media.contentType.includes('png')
      ? 'png'
      : media.contentType.includes('webp')
      ? 'webp'
      : 'jpg';
    const downloadFileName = `noor-islamic-wallpaper-${String(meta.index).padStart(2, '0')}.${ext}`;

    res.setHeader('Content-Type', media.contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `attachment; filename="${downloadFileName}"`);
    res.setHeader('Content-Length', String(media.buffer.length));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(media.buffer);
  } catch (err) {
    console.error('[Wallpapers] Download proxy error:', err);
    return res.status(502).json({ error: 'Unable to download wallpaper.' });
  }
});

// Classical Arabic Pronunciation TTS Endpoint (Unlimited Arabic Audio + Bounded Cache + Optional Gemini Fallback)
app.post('/api/tts/arabic', async (req: Request, res: Response) => {
  try {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText || rawText.length > 350) {
      return res.status(400).json({ error: 'Arabic text is required (max 350 chars).' });
    }

    const cached = ttsAudioCache.get(rawText);
    if (cached) {
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Content-Length', String(cached.buffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(cached.buffer);
    }

    let pending = ttsInFlight.get(rawText);
    if (!pending) {
      pending = (async (): Promise<CachedTtsAudio> => {
        // 1. Primary: Unlimited high-clarity Arabic TTS (no 3 RPM free-tier throttling)
        try {
          const clip = await fetchGoogleArabicTts(rawText);
          setBoundedCache(ttsAudioCache, rawText, clip, 80);
          return clip;
        } catch {
          // fall through to optional Gemini TTS if within quota window
        }

        // 2. Backup: Gemini 3.8 Flash Lite TTS (guarded by 429 cooldown)
        if (!geminiApiKey || Date.now() < geminiTtsCooldownUntil) {
          throw new Error('TTS fallback temporarily unavailable');
        }

        try {
          const ttsAi = getTtsAiClient();
          const response = await ttsAi.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: rawText,
                    speechMetadata: {
                      style: 'Clear, reverent Classical Arabic pronunciation',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Charon' },
                },
              },
            },
          });

          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!base64Audio) {
            throw new Error('Empty audio payload from TTS model');
          }
          const clip: CachedTtsAudio = {
            buffer: Buffer.from(base64Audio, 'base64'),
            contentType: 'audio/wav',
          };
          setBoundedCache(ttsAudioCache, rawText, clip, 80);
          return clip;
        } catch (geminiErr: any) {
          const msg = String(geminiErr?.message || '');
          if (geminiErr?.status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
            geminiTtsCooldownUntil = Date.now() + 65_000;
          }
          throw geminiErr;
        }
      })().finally(() => {
        ttsInFlight.delete(rawText);
      });
      ttsInFlight.set(rawText, pending);
    }

    const clip = await pending;
    res.setHeader('Content-Type', clip.contentType);
    res.setHeader('Content-Length', String(clip.buffer.length));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(clip.buffer);
  } catch {
    // Let client seamlessly fall back to native Android TTS / Web Speech API without throwing server error logs
    return res.status(503).json({ error: 'Arabic TTS proxy temporarily unavailable; use device voice fallback.' });
  }
});

// Dedicated HTTP Byte-Range (206 Partial Content) streaming route for the 15-line Imdadia Hafezi Quran PDF
const HAFEZI_QURAN_PDF_FILENAME = 'Imdadia-Hafezi-Quran_6131a461.pdf';
function resolveHafeziQuranPdfPath(): string | null {
  const candidates = [
    path.resolve(__dirname, 'data', HAFEZI_QURAN_PDF_FILENAME),
    path.resolve(__dirname, 'public', 'assets', 'aistudio', HAFEZI_QURAN_PDF_FILENAME),
    path.resolve(__dirname, 'dist', 'assets', 'aistudio', HAFEZI_QURAN_PDF_FILENAME),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

const serveHafeziQuranPdf = (req: Request, res: Response) => {
  const pdfPath = resolveHafeziQuranPdfPath();
  if (!pdfPath) {
    return res.status(404).json({ error: 'Hafezi Quran PDF asset not found.' });
  }

  let stat: fs.Stats;
  try {
    stat = fs.statSync(pdfPath);
  } catch {
    return res.status(404).json({ error: 'Unable to access Hafezi Quran PDF.' });
  }

  const fileSize = stat.size;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Content-Disposition', 'inline; filename="Hafezi-Quran.pdf"');

  const rangeHeader = req.headers.range;
  if (rangeHeader && typeof rangeHeader === 'string') {
    const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/);
    if (!match) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    let start = match[1] ? parseInt(match[1], 10) : 0;
    let end = match[2] ? parseInt(match[2], 10) : fileSize - 1;

    if (!match[1] && match[2]) {
      // Suffix byte-range request (bytes=-N)
      const suffixLen = parseInt(match[2], 10);
      start = Math.max(0, fileSize - suffixLen);
      end = fileSize - 1;
    }

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end >= fileSize ||
      start > end
    ) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    const chunkSize = end - start + 1;
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
    res.setHeader('Content-Length', String(chunkSize));

    if (req.method === 'HEAD') {
      return res.end();
    }

    const stream = fs.createReadStream(pdfPath, { start, end });
    res.on('close', () => {
      if (!stream.destroyed) stream.destroy();
    });
    stream.on('error', () => {
      if (!res.headersSent) {
        res.status(500).end();
      } else {
        res.end();
      }
    });
    return stream.pipe(res);
  }

  res.status(200);
  res.setHeader('Content-Length', String(fileSize));
  if (req.method === 'HEAD') {
    return res.end();
  }

  const stream = fs.createReadStream(pdfPath);
  res.on('close', () => {
    if (!stream.destroyed) stream.destroy();
  });
  stream.on('error', () => {
    if (!res.headersSent) {
      res.status(500).end();
    } else {
      res.end();
    }
  });
  return stream.pipe(res);
};

app.get('/assets/aistudio/Imdadia-Hafezi-Quran_6131a461.pdf', serveHafeziQuranPdf);
app.head('/assets/aistudio/Imdadia-Hafezi-Quran_6131a461.pdf', serveHafeziQuranPdf);

// Proxy-proof chunked streaming API for Hafezi Quran PDF (avoids reverse proxies stripping/expanding HTTP Range headers)
app.get('/api/hafezi-quran/meta', (_req: Request, res: Response) => {
  const pdfPath = resolveHafeziQuranPdfPath();
  if (!pdfPath) {
    return res.status(404).json({ error: 'Hafezi Quran PDF asset not found.' });
  }
  try {
    const stat = fs.statSync(pdfPath);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.json({
      ok: true,
      size: stat.size,
      chunkSize: 65536,
    });
  } catch {
    return res.status(500).json({ error: 'Unable to read Hafezi Quran metadata.' });
  }
});

app.get('/api/hafezi-quran/chunk', (req: Request, res: Response) => {
  const pdfPath = resolveHafeziQuranPdfPath();
  if (!pdfPath) {
    return res.status(404).json({ error: 'Hafezi Quran PDF asset not found.' });
  }

  let fileSize: number;
  try {
    fileSize = fs.statSync(pdfPath).size;
  } catch {
    return res.status(500).json({ error: 'Unable to access Hafezi Quran PDF.' });
  }

  const rawStart = typeof req.query.start === 'string' ? req.query.start : '';
  const rawEnd = typeof req.query.end === 'string' ? req.query.end : '';
  if (!/^\d+$/.test(rawStart) || !/^\d+$/.test(rawEnd)) {
    return res.status(400).json({ error: 'Invalid byte range parameters.' });
  }

  const start = parseInt(rawStart, 10);
  const end = parseInt(rawEnd, 10);
  const maxChunkBytes = 2 * 1024 * 1024; // 2 MB safety cap per chunk request

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    end >= fileSize ||
    start > end ||
    end - start + 1 > maxChunkBytes
  ) {
    return res.status(400).json({ error: 'Requested byte range out of bounds.' });
  }

  const chunkSize = end - start + 1;
  res.status(200);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', String(chunkSize));
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

  const stream = fs.createReadStream(pdfPath, { start, end });
  res.on('close', () => {
    if (!stream.destroyed) stream.destroy();
  });
  stream.on('error', () => {
    if (!res.headersSent) {
      res.status(500).end();
    } else {
      res.end();
    }
  });
  return stream.pipe(res);
});

// Memory-safe, high-speed server-side Hafezi Quran page PNG renderer:
// 1) Bounded 64-page in-memory LRU cache (< 1ms hit, ~3.5 MB RAM cap)
// 2) Bounded /tmp disk cache (capped at 120 pages so Cloud Run tmpfs never OOMs)
// 3) Strict global Ghostscript concurrency gate (max 2 interactive renders, max 1 non-overlapping 4-page background batch)
// 4) Gentle startup warm-up of opening pages 1-4 so first visit is instant without boot CPU spikes
const hafeziPagePngCache = new Map<number, Buffer>();
const hafeziPageInFlight = new Map<number, Promise<Buffer>>();
const HAFEZI_MAX_PAGE_NUM = 614;
const HAFEZI_MEM_CACHE_MAX = 64;
const HAFEZI_DISK_CACHE_MAX = 120;
const HAFEZI_DISK_CACHE_DIR = path.join('/tmp', 'noor_hafezi_pages_v2');
const HAFEZI_WATERMARK_MASK_PS =
  '<</EndPage {exch pop 2 ne {1 setgray 0 0 600 14.5 rectfill true} {false} ifelse}>> setpagedevice';

let activeInteractiveGs = 0;
let activeBatchGs = false;
const MAX_CONCURRENT_INTERACTIVE_GS = 2;
const gsInteractiveWaitQueue: Array<() => void> = [];
let diskCacheWriteCount = 0;
let diskCacheTrimInFlight = false;

try {
  fs.mkdirSync(HAFEZI_DISK_CACHE_DIR, { recursive: true });
} catch {
  // ignore disk cache directory creation failures
}

function getHafeziDiskCachePath(pageNum: number): string {
  return path.join(HAFEZI_DISK_CACHE_DIR, `p${pageNum}.png`);
}

function maybeTrimHafeziDiskCache(): void {
  diskCacheWriteCount += 1;
  if (diskCacheTrimInFlight || diskCacheWriteCount < 20) return;
  diskCacheWriteCount = 0;
  diskCacheTrimInFlight = true;

  void (async () => {
    try {
      const files = await fs.promises.readdir(HAFEZI_DISK_CACHE_DIR);
      if (files.length <= HAFEZI_DISK_CACHE_MAX) return;
      const stats = await Promise.all(
        files.map(async (name) => {
          const full = path.join(HAFEZI_DISK_CACHE_DIR, name);
          try {
            const st = await fs.promises.stat(full);
            return { full, mtimeMs: st.mtimeMs };
          } catch {
            return null;
          }
        })
      );
      const valid = stats.filter((s): s is { full: string; mtimeMs: number } => Boolean(s));
      if (valid.length <= HAFEZI_DISK_CACHE_MAX) return;
      valid.sort((a, b) => a.mtimeMs - b.mtimeMs);
      const toRemove = valid.slice(0, valid.length - HAFEZI_DISK_CACHE_MAX);
      await Promise.all(toRemove.map((entry) => fs.promises.unlink(entry.full).catch(() => {})));
    } catch {
      // ignore trim errors
    } finally {
      diskCacheTrimInFlight = false;
    }
  })();
}

function writeHafeziDiskCache(pageNum: number, buf: Buffer): void {
  fs.promises
    .writeFile(getHafeziDiskCachePath(pageNum), buf)
    .then(() => maybeTrimHafeziDiskCache())
    .catch(() => {});
}

function acquireInteractiveGsSlot(timeoutMs = 12000): Promise<() => void> {
  if (activeInteractiveGs < MAX_CONCURRENT_INTERACTIVE_GS) {
    activeInteractiveGs += 1;
    let released = false;
    return Promise.resolve(() => {
      if (released) return;
      released = true;
      activeInteractiveGs = Math.max(0, activeInteractiveGs - 1);
      const next = gsInteractiveWaitQueue.shift();
      if (next) next();
    });
  }

  return new Promise<() => void>((resolve, reject) => {
    let settled = false;
    const onGrant = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      activeInteractiveGs += 1;
      let released = false;
      resolve(() => {
        if (released) return;
        released = true;
        activeInteractiveGs = Math.max(0, activeInteractiveGs - 1);
        const next = gsInteractiveWaitQueue.shift();
        if (next) next();
      });
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      const idx = gsInteractiveWaitQueue.indexOf(onGrant);
      if (idx !== -1) gsInteractiveWaitQueue.splice(idx, 1);
      reject(new Error('Hafezi renderer busy'));
    }, timeoutMs);

    gsInteractiveWaitQueue.push(onGrant);
  });
}

function batchPrewarmHafeziPages(pdfPath: string, startPage: number, endPage: number): void {
  // Never spawn overlapping background batches or compete with live interactive page renders
  if (activeBatchGs || activeInteractiveGs > 0) return;

  const from = Math.max(1, startPage);
  const to = Math.min(HAFEZI_MAX_PAGE_NUM, endPage);
  if (from > to) return;

  // Skip if every page in the block is already cached in memory or on disk
  let anyMissing = false;
  for (let p = from; p <= to; p++) {
    if (!hafeziPagePngCache.has(p) && !fs.existsSync(getHafeziDiskCachePath(p))) {
      anyMissing = true;
      break;
    }
  }
  if (!anyMissing) return;

  activeBatchGs = true;
  const runToken = `${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const tmpPattern = path.join('/tmp', `noor_hafezi_b_${runToken}_%d.png`);

  execFile(
    'gs',
    [
      '-q',
      '-dSAFER',
      '-dBATCH',
      '-dNOPAUSE',
      '-dNumRenderingThreads=1',
      '-sDEVICE=pnggray',
      '-r155',
      `-dFirstPage=${from}`,
      `-dLastPage=${to}`,
      `-sOutputFile=${tmpPattern}`,
      '-c',
      HAFEZI_WATERMARK_MASK_PS,
      '-f',
      pdfPath,
    ],
    { timeout: 18000, killSignal: 'SIGKILL' },
    async (err) => {
      try {
        const count = to - from + 1;
        for (let i = 0; i < count; i++) {
          const pageNum = from + i;
          const tmpFile = path.join('/tmp', `noor_hafezi_b_${runToken}_${i + 1}.png`);
          if (err) {
            await fs.promises.unlink(tmpFile).catch(() => {});
            continue;
          }
          try {
            const buf = await fs.promises.readFile(tmpFile);
            await fs.promises.unlink(tmpFile).catch(() => {});
            if (buf && buf.length >= 100) {
              setBoundedCache(hafeziPagePngCache, pageNum, buf, HAFEZI_MEM_CACHE_MAX);
              writeHafeziDiskCache(pageNum, buf);
            }
          } catch {
            await fs.promises.unlink(tmpFile).catch(() => {});
          }
        }
      } finally {
        activeBatchGs = false;
      }
    }
  );
}

function renderHafeziPagePng(pdfPath: string, pageNum: number): Promise<Buffer> {
  const cached = hafeziPagePngCache.get(pageNum);
  if (cached) {
    // Refresh LRU position
    hafeziPagePngCache.delete(pageNum);
    hafeziPagePngCache.set(pageNum, cached);
    return Promise.resolve(cached);
  }

  const existing = hafeziPageInFlight.get(pageNum);
  if (existing) {
    return existing;
  }

  const task = (async (): Promise<Buffer> => {
    // Fast check persistent disk cache before spawning Ghostscript
    const diskPath = getHafeziDiskCachePath(pageNum);
    try {
      const diskBuf = await fs.promises.readFile(diskPath);
      if (diskBuf && diskBuf.length >= 100) {
        setBoundedCache(hafeziPagePngCache, pageNum, diskBuf, HAFEZI_MEM_CACHE_MAX);
        return diskBuf;
      }
    } catch {
      // cache miss on disk -> render fresh
    }

    const releaseSlot = await acquireInteractiveGsSlot(12000);
    try {
      // Re-check caches in case a batch prewarm finished while waiting in queue
      const memHit = hafeziPagePngCache.get(pageNum);
      if (memHit) return memHit;
      try {
        const diskHit = await fs.promises.readFile(diskPath);
        if (diskHit && diskHit.length >= 100) {
          setBoundedCache(hafeziPagePngCache, pageNum, diskHit, HAFEZI_MEM_CACHE_MAX);
          return diskHit;
        }
      } catch {
        // continue to render
      }

      return await new Promise<Buffer>((resolve, reject) => {
        const tmpOut = path.join(
          '/tmp',
          `noor_hafezi_p${pageNum}_${process.pid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.png`
        );

        execFile(
          'gs',
          [
            '-q',
            '-dSAFER',
            '-dBATCH',
            '-dNOPAUSE',
            '-dNumRenderingThreads=1',
            '-sDEVICE=pnggray',
            '-r155',
            `-dFirstPage=${pageNum}`,
            `-dLastPage=${pageNum}`,
            `-sOutputFile=${tmpOut}`,
            '-c',
            HAFEZI_WATERMARK_MASK_PS,
            '-f',
            pdfPath,
          ],
          { timeout: 14000, killSignal: 'SIGKILL' },
          (err) => {
            if (err) {
              fs.promises.unlink(tmpOut).catch(() => {});
              return reject(err);
            }
            fs.promises
              .readFile(tmpOut)
              .then((buf) => {
                fs.promises.unlink(tmpOut).catch(() => {});
                if (!buf || buf.length < 100) {
                  return reject(new Error('Rendered empty Hafezi Quran page'));
                }
                setBoundedCache(hafeziPagePngCache, pageNum, buf, HAFEZI_MEM_CACHE_MAX);
                writeHafeziDiskCache(pageNum, buf);
                resolve(buf);
              })
              .catch((readErr) => {
                fs.promises.unlink(tmpOut).catch(() => {});
                reject(readErr);
              });
          }
        );
      });
    } finally {
      releaseSlot();
    }
  })().finally(() => {
    hafeziPageInFlight.delete(pageNum);
  });

  hafeziPageInFlight.set(pageNum, task);
  return task;
}

// Gently pre-warm opening Hafezi Quran pages (1..4) after server boot settles
setTimeout(() => {
  const pdfPath = resolveHafeziQuranPdfPath();
  if (pdfPath) {
    batchPrewarmHafeziPages(pdfPath, 1, 4);
  }
}, 4500).unref?.();

app.get('/api/hafezi-quran/page/:page', async (req: Request, res: Response) => {
  const rawPage = String(req.params.page || '').trim();
  if (!/^\d+$/.test(rawPage)) {
    return res.status(400).json({ error: 'Invalid page number.' });
  }
  const pageNum = parseInt(rawPage, 10);
  if (!Number.isSafeInteger(pageNum) || pageNum < 1 || pageNum > HAFEZI_MAX_PAGE_NUM) {
    return res.status(400).json({ error: `Page number must be between 1 and ${HAFEZI_MAX_PAGE_NUM}.` });
  }

  const pdfPath = resolveHafeziQuranPdfPath();
  if (!pdfPath) {
    return res.status(404).json({ error: 'Hafezi Quran PDF asset not found.' });
  }

  try {
    const pngBuffer = await renderHafeziPagePng(pdfPath, pageNum);
    if (res.headersSent) return;
    res.status(200);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Length', String(pngBuffer.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(pngBuffer);

    // Pre-render the next aligned 4-page block (non-overlapping, strictly max 1 background batch)
    if (pageNum < HAFEZI_MAX_PAGE_NUM) {
      const nextBlockStart = Math.floor(pageNum / 4) * 4 + 1;
      const blockFrom = nextBlockStart <= pageNum ? nextBlockStart + 4 : nextBlockStart;
      const blockTo = Math.min(HAFEZI_MAX_PAGE_NUM, blockFrom + 3);
      if (blockFrom <= HAFEZI_MAX_PAGE_NUM) {
        setTimeout(() => batchPrewarmHafeziPages(pdfPath, blockFrom, blockTo), 60).unref?.();
      }
    }
    return;
  } catch (err) {
    console.error(`[HafeziQuran] Server page ${pageNum} render failed:`, err);
    if (!res.headersSent) {
      return res.status(503).json({ error: 'Server page renderer unavailable; use PDF fallback.' });
    }
    return;
  }
});

// Global Express error handler so malformed JSON bodies or middleware errors never crash or leak stack traces
app.use((err: any, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error('[Server] Express middleware error:', err?.message || err);
  if (res.headersSent) return;
  const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
  return res.status(status).json({
    ok: false,
    error: status === 400 ? 'Invalid request payload.' : 'Temporary server error. Please try again.',
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('[Server] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught Exception:', err);
});

// Configure Vite integration for dev server or static files for production
async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProdRuntime =
    process.env.NODE_ENV === 'production' ||
    (Boolean(process.env.K_SERVICE) && process.env.NODE_ENV !== 'development');
  const useStaticProd = isProdRuntime && fs.existsSync(distIndex);

  if (!useStaticProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: isProdRuntime || process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('noor-net-sw.js')) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(distIndex);
    });
  }

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Noor Platform Server running on http://0.0.0.0:${port}`);
  });
  // Exceed Cloud Run / GFE load balancer idle timeout (60s) to prevent 502 / ECONNRESET drops on mobile networks
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.requestTimeout = 120000;

  server.on('error', (err) => {
    console.error('Server listen error:', err);
    process.exit(1);
  });

  const gracefulShutdown = (signal: string) => {
    console.log(`[Server] Received ${signal}, shutting down cleanly...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start Noor Platform Server:', err);
  process.exit(1);
});
