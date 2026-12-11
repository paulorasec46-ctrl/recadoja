import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig, FIREBASE_CONFIGURADO } from './firebaseConfig.js';

const CHAVE_PERFIL = 'recadoja_perfil_v1';

export function garantirFirebase() {
  if (!FIREBASE_CONFIGURADO) {
    throw new Error('Firebase não configurado.');
  }
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  return { app, auth, db };
}

export async function entrarAnonimo() {
  if (!FIREBASE_CONFIGURADO) return null;
  const { auth } = garantirFirebase();
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}

export function normalizarNumero(valor) {
  const digitos = String(valor || '').replace(/\D/g, '');
  if (!digitos) return '';
  if (digitos.startsWith('55') && digitos.length >= 12) return digitos;
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  return digitos;
}

export function formatarNumero(numero) {
  const d = String(numero || '').replace(/\D/g, '');
  const semPais = d.startsWith('55') && d.length >= 12 ? d.slice(2) : d;
  if (semPais.length === 11) {
    return `(${semPais.slice(0, 2)}) ${semPais.slice(2, 7)}-${semPais.slice(7)}`;
  }
  if (semPais.length === 10) {
    return `(${semPais.slice(0, 2)}) ${semPais.slice(2, 6)}-${semPais.slice(6)}`;
  }
  return numero || '';
}

export function carregarPerfil() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_PERFIL) || 'null');
  } catch (e) {
    return null;
  }
}

export function salvarPerfil(perfil) {
  try {
    localStorage.setItem(CHAVE_PERFIL, JSON.stringify(perfil));
  } catch (e) {}
}

export function apagarPerfil() {
  try {
    localStorage.removeItem(CHAVE_PERFIL);
  } catch (e) {}
}
