import { useEffect, useState, useCallback } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const DEFAULT_DATA = {
  currentWeek: 1,
  startWeight: 87,
  startWaist: 96,
  age: 40,
  workouts: {}, // key: `w${week}_${dayKey}` -> { completed, updatedAt, exercises: { [exId]: [{ weight, reps, rir, done }] } }
  cardioLogs: [], // [{ id, date, week, dayKey, type, duration, speed, incline, rpe, notes }]
  weeklyMetrics: {}, // key: `w${week}` -> { weight, waist, sleep, energy, dietCompliance, notes }
  dailyHabits: {}, // key: YYYY-MM-DD -> { waterL, creatine, proteinDone, caloriesDone, meals: { [id]: bool } }
};

function getLocalKey(uid) {
  return `gemgym_user_data_${uid}`;
}

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useUserData(user) {
  const [data, setData] = useState(DEFAULT_DATA);
  const [syncStatus, setSyncStatus] = useState('loading'); // 'loading' | 'cloud' | 'local_fallback' | 'saving'
  const [syncError, setSyncError] = useState('');

  useEffect(() => {
    if (!user?.uid) {
      setData(DEFAULT_DATA);
      setSyncStatus('loading');
      return;
    }

    // Önce hızlı açılış için yerel önbellekten yükle
    try {
      const localRaw = localStorage.getItem(getLocalKey(user.uid));
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        setData({ ...DEFAULT_DATA, ...parsed });
      }
    } catch {
      // ignore
    }

    const userDocRef = doc(db, 'users', user.uid, 'appData', 'state');

    const unsub = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_DATA, ...snap.data() };
          setData(merged);
          try {
            localStorage.setItem(getLocalKey(user.uid), JSON.stringify(merged));
          } catch {
            // ignore
          }
        }
        setSyncStatus('cloud');
        setSyncError('');
      },
      (err) => {
        console.warn('Firestore senkronizasyon uyarısı:', err?.code || err?.message);
        setSyncStatus('local_fallback');
        setSyncError(
          err?.code === 'permission-denied'
            ? 'Firestore güvenlik kuralları henüz ayarlanmamış. Veriler cihazınızda saklanıyor; bulut senkronizasyonu için README içindeki Firestore kurallarını ekleyin.'
            : 'Bulut veritabanına ulaşılamadı (Firestore henüz etkinleştirilmemiş olabilir). Veriler yerel olarak güvenle kaydediliyor.'
        );
      }
    );

    return () => unsub();
  }, [user?.uid]);

  const persistData = useCallback(
    async (updater) => {
      if (!user?.uid) return;
      let nextState = null;
      setData((prev) => {
        nextState = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        try {
          localStorage.setItem(getLocalKey(user.uid), JSON.stringify(nextState));
        } catch {
          // ignore
        }
        return nextState;
      });

      if (!nextState) return;
      try {
        setSyncStatus((s) => (s === 'local_fallback' ? s : 'saving'));
        const userDocRef = doc(db, 'users', user.uid, 'appData', 'state');
        await setDoc(userDocRef, nextState, { merge: true });
        setSyncStatus('cloud');
        setSyncError('');
      } catch (err) {
        console.warn('Firestore kayıt uyarısı:', err?.code || err?.message);
        setSyncStatus('local_fallback');
      }
    },
    [user?.uid]
  );

  return { data, persistData, syncStatus, syncError };
}
