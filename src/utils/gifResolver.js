// Çok katmanlı canlı animasyonlu egzersiz GIF çözücü
// 1. Katman: Doğrulanmış açık kaynak egzersiz GIF kataloğu (jsDelivr & GitHub Raw CDN)
// 2. Katman: static.exercisedb.dev CDN medya aynası
// 3. Katman: Ücretsiz ExerciseDB V1 API (oss.exercisedb.dev)

const DATASET_URLS = [
  'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/data/exercises.json',
  'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json',
];

const JSDELIVR_BASE = 'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/';
const RAW_GH_BASE = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/';
const EXERCISEDB_MEDIA_BASE = 'https://static.exercisedb.dev/media/';
const EXERCISEDB_API = 'https://oss.exercisedb.dev/api/v1/exercises';

const CACHE_KEY = 'gemgym_gif_catalog_v1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 gün

let catalogPromise = null;
let catalogMemory = null;

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .replace(/[-_/()]/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractName(item) {
  if (!item) return '';
  if (typeof item.name === 'string') return item.name;
  if (item.name && typeof item.name === 'object') {
    return item.name.en || Object.values(item.name)[0] || '';
  }
  return item.title || '';
}

function extractGifUrls(item) {
  const urls = [];
  const rawPath = item?.gif_url || item?.gifUrl || '';
  if (rawPath) {
    if (rawPath.startsWith('http')) {
      urls.push(rawPath);
    } else {
      const cleanPath = rawPath.replace(/^\//, '');
      urls.push(`${JSDELIVR_BASE}${cleanPath}`);
      urls.push(`${RAW_GH_BASE}${cleanPath}`);
      // Örn: videos/0025-EIeI8Vf.gif -> EIeI8Vf
      const match = cleanPath.match(/-([A-Za-z0-9]+)\.gif$/i);
      if (match && match[1]) {
        urls.push(`${EXERCISEDB_MEDIA_BASE}${match[1]}.gif`);
      }
    }
  }
  return urls;
}

export async function loadExerciseCatalog() {
  if (catalogMemory) return catalogMemory;
  if (catalogPromise) return catalogPromise;

  catalogPromise = (async () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.items) && Date.now() - parsed.ts < CACHE_TTL_MS) {
          catalogMemory = parsed.items;
          return catalogMemory;
        }
      }
    } catch {
      // localStorage erişilemiyorsa devam et
    }

    for (const url of DATASET_URLS) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : (data.exercises || data.data || []);
        const compact = rawList
          .map((item) => ({
            n: normalizeText(extractName(item)),
            g: item.gif_url || item.gifUrl || '',
          }))
          .filter((x) => x.n && x.g);

        if (compact.length > 50) {
          catalogMemory = compact;
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), items: compact }));
          } catch {
            // Kota aşımı olursa sadece bellekte tut
          }
          return compact;
        }
      } catch {
        // Sonraki CDN kaynağını dene
      }
    }
    return [];
  })();

  return catalogPromise;
}

function scoreMatch(candidateName, queryTerms) {
  let bestScore = 0;
  for (let i = 0; i < queryTerms.length; i++) {
    const q = normalizeText(queryTerms[i]);
    if (!q) continue;
    const priorityBoost = (queryTerms.length - i) * 3;
    if (candidateName === q) return 1000 + priorityBoost;
    if (candidateName.includes(q)) {
      const lenPenalty = Math.max(0, candidateName.length - q.length) * 0.4;
      bestScore = Math.max(bestScore, 500 + priorityBoost - lenPenalty);
      continue;
    }
    const tokens = q.split(' ').filter(Boolean);
    const candTokens = candidateName.split(' ');
    let hits = 0;
    for (const t of tokens) {
      if (candTokens.some((ct) => ct === t || ct.startsWith(t))) hits++;
    }
    if (hits > 0) {
      const ratio = hits / tokens.length;
      if (ratio >= 0.65) {
        const extraPenalty = Math.max(0, candTokens.length - tokens.length) * 8;
        bestScore = Math.max(bestScore, ratio * 300 + priorityBoost - extraPenalty);
      }
    }
  }
  return bestScore;
}

const resolvedCache = new Map();

export async function resolveExerciseGifs(exercise) {
  const key = exercise.id;
  if (resolvedCache.has(key)) return resolvedCache.get(key);

  const candidates = [];
  const seen = new Set();
  const pushUrl = (u) => {
    if (u && !seen.has(u)) {
      seen.add(u);
      candidates.push(u);
    }
  };

  // Varsa önceden doğrulanmış direkt GIF URL'lerini ekle
  if (Array.isArray(exercise.directGifUrls)) {
    exercise.directGifUrls.forEach(pushUrl);
  }

  // 1. Katman: GitHub / jsDelivr açık egzersiz GIF veri seti
  const catalog = await loadExerciseCatalog();
  if (catalog.length > 0) {
    const terms = exercise.gifQueries || [exercise.nameEn];
    const scored = catalog
      .map((item) => ({ item, score: scoreMatch(item.n, terms) }))
      .filter((x) => x.score >= 180)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    for (const s of scored) {
      extractGifUrls({ gif_url: s.item.g }).forEach(pushUrl);
    }
  }

  // 2. Katman: Katalogdan yeterli eşleşme gelmezse ücretsiz ExerciseDB V1 API'den çek
  if (candidates.length < 2) {
    const firstQuery = (exercise.gifQueries && exercise.gifQueries[0]) || exercise.nameEn;
    try {
      const res = await fetch(
        `${EXERCISEDB_API}?search=${encodeURIComponent(firstQuery)}&limit=3`
      );
      if (res.ok) {
        const json = await res.json();
        const arr = json?.data || json?.exercises || [];
        for (const item of arr) {
          if (item.gifUrl) pushUrl(item.gifUrl);
        }
      }
    } catch {
      // Sessizce geç, mevcut adaylar kullanılır
    }
  }

  resolvedCache.set(key, candidates);
  return candidates;
}
