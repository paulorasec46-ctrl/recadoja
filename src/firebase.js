// Configuração do Firebase — sinalização WebRTC, cadastro por telefone
// e acordar o celular com o app fechado (FCM).
//
// Projeto: falaa-4789d (criado por Paulo em 2026-12-07 no Firebase Console).
// Firestore em modo de produção; Authentication com Telefone e Anônimo.
//
// O QUE AINDA FALTA (veja o README.md):
//   - Chave VAPID (Project settings > Cloud Messaging > par de chaves Web):
//     só usada no navegador; no Android o token FCM vem do plugin nativo.
//   - SHA-1 e SHA-256 do app Android (para o SMS funcionar no aparelho).
//   - Publicar as regras do firestore.rules (estão no README.md).
//   - Baixar o google-services.json e colocar em android/app/.
//   - Implantar a Cloud Function de exemplo em functions/.
//   - Testar com dois celulares, incluindo app fechado.
//
// Com a config preenchida, o app sai do MODO DEMONSTRAÇÃO e usa o
// Firebase de verdade. Nada é gravado nem no modo demo nem no modo real:
// o áudio é ao vivo e some.

export const firebaseConfig = {
  apiKey: "AIzaSyCGwAM2AIfQWRM9BCY6oGpwSfJCelVxfdA",
  authDomain: "falaa-4789d.firebaseapp.com",
  projectId: "falaa-4789d",
  storageBucket: "falaa-4789d.firebasestorage.app",
  messagingSenderId: "744680457329",
  appId: "1:744680457329:web:bc51f202c8fa4d6e5387d0",
  vapidKey: "SEU_VAPID_KEY"
};

export const FIREBASE_CONFIGURADO =
  firebaseConfig.apiKey !== "SEU_API_KEY" &&
  firebaseConfig.projectId !== "SEU_PROJETO";
