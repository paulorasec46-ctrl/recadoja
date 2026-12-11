// Cadastro por número de telefone + PIN de 6 dígitos (Fala Aí).

import { garantirFirebase, normalizarNumero } from './firebase.js';

function emailDoNumero(numeroNorm) {
  return `${numeroNorm}@falaai.app`;
}

// Entra na conta se o número já existir (validando o PIN) ou cria uma
// conta nova caso ainda não esteja cadastrado no Firebase Auth.
export async function entrarOuCadastrarComPin({ nome, numero, pin }) {
  const n = normalizarNumero(numero);
  if (!n || n.length < 12) {
    throw new Error('Número inválido. Digite com DDD, ex.: (32) 98840-0421.');
  }
  const pinLimpo = String(pin || '').replace(/\D/g, '');
  if (pinLimpo.length !== 6) {
    throw new Error('O PIN precisa ter 6 números.');
  }

  const { auth } = await garantirFirebase();
  const { signInWithEmailAndPassword, createUserWithEmailAndPassword } = await import('firebase/auth');

  const email = emailDoNumero(n);
  const senha = `fa_${pinLimpo}`;

  try {
    const cred = await signInWithEmailAndPassword(auth, email, senha);
    return { user: cred.user, numero: n, novo: false };
  } catch (err) {
    const code = err?.code || '';
    if (
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-credential' ||
      code === 'auth/invalid-login-credentials'
    ) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, senha);
        return { user: cred.user, numero: n, novo: true };
      } catch (createErr) {
        if (createErr?.code === 'auth/email-already-in-use') {
          throw new Error('PIN incorreto para este número.');
        }
        throw createErr;
      }
    }
    if (code === 'auth/wrong-password') {
      throw new Error('PIN incorreto para este número.');
    }
    throw err;
  }
}

export async function criarPerfilFirestore({ numero, nome }) {
  const { db } = await garantirFirebase();
  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const n = normalizarNumero(numero);
  await setDoc(
    doc(db, 'falaai-usuarios', n),
    { nome, numero: n, criadoEm: serverTimestamp() },
    { merge: true }
  );
  return n;
}

export async function buscarUsuario(numero) {
  const { db } = await garantirFirebase();
  const { doc, getDoc } = await import('firebase/firestore');
  const n = normalizarNumero(numero);
  const snap = await getDoc(doc(db, 'falaai-usuarios', n));
  return snap.exists() ? { numero: n, ...snap.data() } : null;
}

export async function enviarPedidoContato({ meuNumero, meuNome, numero, nomeOutro }) {
  const { db } = await garantirFirebase();
  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const outro = normalizarNumero(numero);
  const eu = normalizarNumero(meuNumero);
  const pedido = {
    de: eu,
    para: outro,
    nomeDe: meuNome,
    nomePara: nomeOutro || '',
    status: 'pendente',
    em: serverTimestamp(),
  };
  await setDoc(doc(db, 'falaai-usuarios', eu, 'pedidos', outro), pedido);
  await setDoc(doc(db, 'falaai-usuarios', outro, 'pedidos', eu), pedido);
}

export async function responderPedido({ meuNumero, numeroOutro, status }) {
  const { db } = await garantirFirebase();
  const { doc, updateDoc } = await import('firebase/firestore');
  const eu = normalizarNumero(meuNumero);
  const outro = normalizarNumero(numeroOutro);
  await updateDoc(doc(db, 'falaai-usuarios', eu, 'pedidos', outro), { status });
  await updateDoc(doc(db, 'falaai-usuarios', outro, 'pedidos', eu), { status });
}

export async function ouvirPedidos(meuNumero, onPedidos) {
  const { db } = await garantirFirebase();
  const { collection, onSnapshot } = await import('firebase/firestore');
  const eu = normalizarNumero(meuNumero);
  return onSnapshot(collection(db, 'falaai-usuarios', eu, 'pedidos'), (snap) => {
    onPedidos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function salvarTokenFcm(numero, token) {
  if (!token) return;
  try {
    const { db } = await garantirFirebase();
    const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
    await updateDoc(doc(db, 'falaai-usuarios', normalizarNumero(numero)), {
      fcmToken: token,
      fcmAtualizadoEm: serverTimestamp(),
    });
  } catch (e) {}
}
