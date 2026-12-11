// Token do Firebase Cloud Messaging (FCM) — para acordar o celular
// com o app fechado.
//
// Sem Firebase configurado, não faz nada. O token é salvo no perfil
// do usuário no Firestore (falaai-usuarios/{numero}.fcmToken) e é
// ele que a Cloud Function usa para mandar a mensagem de dados que
// acorda o celular de quem vai receber a voz.
//
// No Android (Capacitor), o token vem do serviço nativo do plugin
// (@falaai/voice-channel, método getFcmToken). No web, vem do
// Firebase JS SDK e precisa da chave VAPID (firebaseConfig.vapidKey).

import { Capacitor } from '@capacitor/core';
import { VoiceChannel } from '@falaai/voice-channel';
import { FIREBASE_CONFIGURADO, firebaseConfig } from './firebaseConfig.js';

export async function registrarTokenFcm() {
  if (!FIREBASE_CONFIGURADO) return null;
  try {
    if (Capacitor.isNativePlatform()) {
      const r = await VoiceChannel.getFcmToken();
      return r && r.token ? r.token : null;
    }
    if (!firebaseConfig.vapidKey || String(firebaseConfig.vapidKey).startsWith('SEU_')) return null;
    const { initializeApp, getApps, getApp } = await import('firebase/app');
    const { getMessaging, getToken } = await import('firebase/messaging');
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    return await getToken(getMessaging(app), { vapidKey: firebaseConfig.vapidKey });
  } catch (e) {
    console.warn('Fala Aí: não consegui o token FCM', e);
    return null;
  }
}
