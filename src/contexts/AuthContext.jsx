import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';

const AuthContext = createContext(null);

export function formatAuthEmail(usernameOrEmail) {
  const cleaned = (usernameOrEmail || '').trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned.includes('@')) return cleaned;
  // Türkçe karakterleri ve boşlukları temizleyip Firebase uyumlu dahili e-postaya çevir
  const ascii = cleaned
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9._-]/g, '');
  return `${ascii}@gemgym.local`;
}

export function getDisplayUsername(user) {
  if (!user) return '';
  if (user.displayName) return user.displayName;
  if (user.email && user.email.endsWith('@gemgym.local')) {
    return user.email.replace('@gemgym.local', '');
  }
  return user.email || 'Sporcu';
}

export function translateFirebaseError(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Kullanıcı adı veya şifre hatalı. İlk kez giriyorsanız "Yeni Hesap Oluştur" sekmesinden kayıt olun.';
    case 'auth/email-already-in-use':
      return 'Bu kullanıcı adı zaten kayıtlı. "Giriş Yap" sekmesinden giriş yapabilirsiniz.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalıdır.';
    case 'auth/invalid-email':
      return 'Geçerli bir kullanıcı adı (harf/rakam) veya e-posta adresi girin.';
    case 'auth/operation-not-allowed':
      return 'Firebase Console > Authentication > Sign-in method bölümünden "Email/Password" seçeneğini etkinleştirmeniz gerekiyor.';
    case 'auth/network-request-failed':
      return 'İnternet bağlantınızı kontrol edin.';
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen birkaç dakika bekleyip tekrar deneyin.';
    default:
      return `Giriş sırasında bir hata oluştu (${code || 'bilinmeyen hata'}).`;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (usernameOrEmail, password) => {
    const email = formatAuthEmail(usernameOrEmail);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (usernameOrEmail, password) => {
    const rawName = (usernameOrEmail || '').trim();
    const email = formatAuthEmail(rawName);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = rawName.includes('@') ? rawName.split('@')[0] : rawName;
    await updateProfile(cred.user, { displayName });
    setUser({ ...cred.user, displayName });
    return cred;
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
