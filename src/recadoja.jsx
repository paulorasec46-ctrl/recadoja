import React, { useEffect, useRef, useState } from 'react';
import {
  Zap,
  Send,
  Users,
  Settings,
  Volume2,
  VolumeX,
  Clock,
  Bell,
  BellOff,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  ShieldCheck,
  UserPlus,
  ThumbsUp,
  UserX,
  Smile,
  Heart,
  Sparkles,
  Music,
} from 'lucide-react';
import {
  carregarPerfil,
  salvarPerfil,
  apagarPerfil,
  entrarAnonimo,
  normalizarNumero,
  formatarNumero,
} from './firebase.js';
import {
  entrarOuCadastrarComPin,
  criarPerfilFirestore,
  buscarUsuario,
  enviarPedidoContato,
  responderPedido,
  ouvirPedidos,
  salvarTokenFcm,
} from './conta.js';
import { registrarTokenFcm } from './push.js';
import { FIREBASE_CONFIGURADO, firebaseConfig } from './firebaseConfig.js';

const MODO_DEMO = !FIREBASE_CONFIGURADO;
const CHAVE_STORAGE = 'recadoja_v1';

// Catálogo de sonzinhos exclusivos para cada aviso
const SONZINHOS = [
  {
    id: 'campainha',
    nome: 'Campainha',
    emoji: '🔔',
    tipo: 'triangle',
    notas: [659.25, 880, 1046.5],
    duracao: 0.14,
  },
  {
    id: 'radio',
    nome: 'Bip Rádio',
    emoji: '📻',
    tipo: 'square',
    notas: [1200, 900],
    duracao: 0.08,
  },
  {
    id: 'urgente',
    nome: 'Urgente',
    emoji: '🚨',
    tipo: 'sawtooth',
    notas: [880, 1174.66, 880, 1174.66],
    duracao: 0.1,
  },
  {
    id: 'suave',
    nome: 'Suave',
    emoji: '✨',
    tipo: 'sine',
    notas: [523.25, 659.25, 783.99, 1046.5],
    duracao: 0.13,
  },
  {
    id: 'porta',
    nome: 'Tô na porta',
    emoji: '🚪',
    tipo: 'triangle',
    notas: [783.99, 659.25],
    duracao: 0.22,
  },
];

// Dezenas de frases prontas já combinadas com o som ideal
const FRASES_PRONTAS = [
  // Chegada e Saída
  { categoria: 'Chegada', texto: 'Cheguei aqui na porta!', somId: 'porta' },
  { categoria: 'Chegada', texto: 'Já estou lá embaixo esperando', somId: 'porta' },
  { categoria: 'Chegada', texto: 'Abre o portão para mim!', somId: 'porta' },
  { categoria: 'Chegada', texto: 'Já estou saindo de casa', somId: 'suave' },
  { categoria: 'Chegada', texto: 'Estou a caminho, chego em 5 min', somId: 'suave' },
  { categoria: 'Chegada', texto: 'Cheguei bem, pode ficar tranquilo', somId: 'suave' },
  { categoria: 'Chegada', texto: 'Já estou voltando para casa', somId: 'suave' },
  { categoria: 'Chegada', texto: 'Estou passando aí agora', somId: 'porta' },
  { categoria: 'Chegada', texto: 'Desce aqui na frente rapidinho', somId: 'porta' },
  { categoria: 'Chegada', texto: 'Vou me atrasar 10 minutinhos', somId: 'campainha' },

  // Urgente e Atenção
  { categoria: 'Urgente', texto: 'Urgente! Olha o celular agora', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Me liga urgente por favor!', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Atende o telefone agora!', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Preciso falar com você agora', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Corre aqui rapidinho!', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Atenção! Olha o que eu te mandei', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Acorda! Já está na hora!', somId: 'urgente' },
  { categoria: 'Urgente', texto: 'Não esquece do compromisso agora', somId: 'urgente' },

  // Casa e Família
  { categoria: 'Família', texto: 'O almoço já está pronto!', somId: 'campainha' },
  { categoria: 'Família', texto: 'O jantar está na mesa!', somId: 'campainha' },
  { categoria: 'Família', texto: 'Vem comer antes que esfrie', somId: 'campainha' },
  { categoria: 'Família', texto: 'O café está quentinho!', somId: 'suave' },
  { categoria: 'Família', texto: 'Não esquece de tomar o remédio', somId: 'suave' },
  { categoria: 'Família', texto: 'A entrega chegou aqui em casa', somId: 'porta' },
  { categoria: 'Família', texto: 'Desliga o fogo da cozinha!', somId: 'urgente' },
  { categoria: 'Família', texto: 'Vai chover, recolhe a roupa!', somId: 'campainha' },
  { categoria: 'Família', texto: 'Trancou a porta direitinho?', somId: 'campainha' },
  { categoria: 'Família', texto: 'Bom dia! Já acordou?', somId: 'suave' },
  { categoria: 'Família', texto: 'Boa noite, fica com Deus!', somId: 'suave' },
  { categoria: 'Família', texto: 'Saudades de você!', somId: 'suave' },

  // Compras e Rua
  { categoria: 'Compras', texto: 'Traz pão quando vier?', somId: 'campainha' },
  { categoria: 'Compras', texto: 'Precisa de alguma coisa da rua?', somId: 'campainha' },
  { categoria: 'Compras', texto: 'Estou no mercado, falta algo?', somId: 'campainha' },
  { categoria: 'Compras', texto: 'Passa na farmácia por favor', somId: 'campainha' },
  { categoria: 'Compras', texto: 'Já paguei a conta, tudo certo', somId: 'suave' },
  { categoria: 'Compras', texto: 'Me manda o Pix agora', somId: 'radio' },

  // Carro e Trânsito
  { categoria: 'Carro', texto: 'Tira o carro da garagem pra mim', somId: 'porta' },
  { categoria: 'Carro', texto: 'O trânsito está parado aqui', somId: 'radio' },
  { categoria: 'Carro', texto: 'Já estacionei aqui perto', somId: 'porta' },
  { categoria: 'Carro', texto: 'Preciso de carona hoje', somId: 'campainha' },
  { categoria: 'Carro', texto: 'Coloca gasolina antes de voltar', somId: 'campainha' },

  // Trabalho e Loja
  { categoria: 'Trabalho', texto: 'Cliente esperando no balcão', somId: 'radio' },
  { categoria: 'Trabalho', texto: 'Vem aqui na frente rapidinho', somId: 'radio' },
  { categoria: 'Trabalho', texto: 'Chegou mercadoria nova!', somId: 'radio' },
  { categoria: 'Trabalho', texto: 'Preciso de ajuda aqui no caixa', somId: 'urgente' },
  { categoria: 'Trabalho', texto: 'Pode liberar o pedido agora', somId: 'radio' },
  { categoria: 'Trabalho', texto: 'Reunião começando em 2 minutos', somId: 'campainha' },
  { categoria: 'Trabalho', texto: 'Estou em atendimento, já retorno', somId: 'suave' },
  { categoria: 'Trabalho', texto: 'Confirma o recebimento aí!', somId: 'radio' },
  { categoria: 'Trabalho', texto: 'Intervalo para o almoço agora', somId: 'suave' },
  { categoria: 'Trabalho', texto: 'Pode fechar a loja agora', somId: 'radio' },

  // Rápidas
  { categoria: 'Rápidas', texto: 'Me liga quando puder', somId: 'campainha' },
  { categoria: 'Rápidas', texto: 'Onde você está agora?', somId: 'campainha' },
  { categoria: 'Rápidas', texto: 'Tudo certo por aqui!', somId: 'suave' },
  { categoria: 'Rápidas', texto: 'Pode deixar comigo!', somId: 'suave' },
  { categoria: 'Rápidas', texto: 'Estou ocupado agora, já falo', somId: 'radio' },
  { categoria: 'Rápidas', texto: 'Manda a localização aí', somId: 'campainha' },
  { categoria: 'Rápidas', texto: 'Olha o WhatsApp!', somId: 'campainha' },
  { categoria: 'Rápidas', texto: 'Sim, combinado!', somId: 'suave' },
  { categoria: 'Rápidas', texto: 'Hoje não vai dar', somId: 'radio' },
  { categoria: 'Rápidas', texto: 'Te amo! ❤️', somId: 'suave' },
];

const RESPOSTAS_RAPIDAS = [
  { id: 'ok', texto: 'Ok!', tipo: 'sine', notas: [880, 1046.5], duracao: 0.09 },
  { id: 'ja-vou', texto: 'Já vou!', tipo: 'triangle', notas: [523.25, 659.25, 783.99], duracao: 0.1 },
  { id: 'ja-ligo', texto: 'Já ligo', tipo: 'sine', notas: [659.25, 880], duracao: 0.11 },
  { id: 'nao-posso', texto: 'Agora não dá', tipo: 'sawtooth', notas: [440, 329.63], duracao: 0.15 },
  { id: 'tudo-bem', texto: 'Tudo bem', tipo: 'sine', notas: [523.25, 659.25, 783.99, 1046.5], duracao: 0.11 },
  { id: 'obrigado', texto: 'Obrigado!', tipo: 'triangle', notas: [659.25, 783.99, 1046.5, 1318.5], duracao: 0.1 },
];

const CONTATOS_DEMO = [
  { id: 'maxlene', nome: 'Maxlene', online: true, aprovado: true, silenciado: false },
  { id: 'mae', nome: 'Mãe', online: true, aprovado: true, silenciado: false },
  { id: 'ana', nome: 'Ana', online: true, aprovado: true, silenciado: false },
];

const GRUPOS_DEMO = [
  { id: 'familia', nome: 'Família', membros: ['maxlene', 'mae', 'ana'] },
  { id: 'maxlene', nome: 'Maxlene', membros: ['maxlene'] },
];

function carregarEstadoLocal() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_STORAGE) || 'null');
  } catch (e) {
    return null;
  }
}

function horaAtual() {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function slugGrupo(nome) {
  const s = String(nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s ? `grupo-${s}` : `grupo-${Date.now()}`;
}

function tocarSequenciaSonora(itemSom) {
  if (!itemSom || !Array.isArray(itemSom.notas)) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const agora = ctx.currentTime;
    const dur = itemSom.duracao || 0.12;
    itemSom.notas.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = itemSom.tipo || 'triangle';
      osc.frequency.value = freq;
      const inicio = agora + i * (dur + 0.05);
      gain.gain.setValueAtTime(0.001, inicio);
      gain.gain.exponentialRampToValueAtTime(0.28, inicio + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, inicio + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(inicio);
      osc.stop(inicio + dur + 0.04);
    });
    const tempoTotalMs = (itemSom.notas.length * (dur + 0.05) + 0.3) * 1000;
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, tempoTotalMs);
  } catch (e) {}
}

export function tocarSonzinhoPorId(somId) {
  const encontrado = SONZINHOS.find((s) => s.id === somId) || SONZINHOS[0];
  tocarSequenciaSonora(encontrado);
}

export function tocarSomRespostaPorId(respId) {
  const encontrado = RESPOSTAS_RAPIDAS.find((r) => r.id === respId) || RESPOSTAS_RAPIDAS[0];
  tocarSequenciaSonora(encontrado);
}

export default function RecadoJa() {
  const salvo = carregarEstadoLocal();
  const [aba, setAba] = useState('enviar');
  const [contatos, setContatos] = useState(salvo?.contatos || (MODO_DEMO ? CONTATOS_DEMO : []));
  const [grupos, setGrupos] = useState(
    salvo?.grupos || (MODO_DEMO ? GRUPOS_DEMO : [{ id: 'geral', nome: 'Geral', membros: [] }])
  );
  const [grupoAtivoId, setGrupoAtivoId] = useState(salvo?.grupoAtivoId || (MODO_DEMO ? 'familia' : 'geral'));
  const [ouvintesSel, setOuvintesSel] = useState(null);

  const [tempoPopUp, setTempoPopUp] = useState(salvo?.tempoPopUp ?? 6);
  const [somLigado, setSomLigado] = useState(salvo?.somLigado ?? true);
  const [somSelecionadoId, setSomSelecionadoId] = useState(salvo?.somSelecionadoId || 'campainha');
  const [silencio, setSilencio] = useState(salvo?.silencio || { ligado: false, inicio: '22:00', fim: '07:00' });

  const [mensagem, setMensagem] = useState('');
  const [categoriaFrase, setCategoriaFrase] = useState('Todas');
  const [frasesExtras, setFrasesExtras] = useState(salvo?.frasesExtras || []);
  const [novaFraseTexto, setNovaFraseTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [feedbackEnvio, setFeedbackEnvio] = useState('');

  const [popupAtivo, setPopupAtivo] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [respostaRecebida, setRespostaRecebida] = useState(null);
  const [registro, setRegistro] = useState(salvo?.registro || []);

  const [perfil, setPerfil] = useState(() => carregarPerfil());
  const [nomeCadastro, setNomeCadastro] = useState('');
  const [numeroCadastro, setNumeroCadastro] = useState('');
  const [pinCadastro, setPinCadastro] = useState('');
  const [erroCadastro, setErroCadastro] = useState('');
  const [entrandoConta, setEntrandoConta] = useState(false);

  const [pedidos, setPedidos] = useState([]);
  const [numeroNovoContato, setNumeroNovoContato] = useState('');
  const [buscandoContato, setBuscandoContato] = useState(false);
  const [msgContato, setMsgContato] = useState('');

  const [novoGrupo, setNovoGrupo] = useState('');
  const [editandoGrupo, setEditandoGrupo] = useState(null);
  const [nomeGrupoEdit, setNomeGrupoEdit] = useState('');

  const dbRef = useRef(null);
  const inicioSessaoRef = useRef(Date.now());
  const somLigadoRef = useRef(somLigado);
  somLigadoRef.current = somLigado;
  const silencioRef = useRef(silencio);
  silencioRef.current = silencio;
  const contatosRef = useRef(contatos);
  contatosRef.current = contatos;

  const precisaCadastro = !MODO_DEMO && !perfil;
  const grupoAtivo = grupos.find((g) => g.id === grupoAtivoId) || grupos[0];
  const chaveContato = (c) => c.numero || c.id;
  const contatosAprovados = contatos.filter((c) => c.aprovado);
  const membrosIds = Array.isArray(grupoAtivo?.membros) ? grupoAtivo.membros : [];
  const destinatariosDoGrupo = contatosAprovados.filter(
    (c) => membrosIds.includes(chaveContato(c)) || membrosIds.includes(c.id)
  );
  const destinatariosMarcados =
    ouvintesSel === null
      ? destinatariosDoGrupo
      : destinatariosDoGrupo.filter((c) => ouvintesSel.includes(chaveContato(c)));

  const destinatariosValidos = MODO_DEMO
    ? destinatariosMarcados.filter((c) => !c.silenciado)
    : destinatariosMarcados.filter((c) => !c.silenciado && c.numero);

  const somAtualObj = SONZINHOS.find((s) => s.id === somSelecionadoId) || SONZINHOS[0];

  useEffect(() => {
    localStorage.setItem(
      CHAVE_STORAGE,
      JSON.stringify({
        contatos,
        grupos,
        grupoAtivoId,
        tempoPopUp,
        somLigado,
        somSelecionadoId,
        silencio,
        frasesExtras,
        registro: registro.slice(0, 40),
      })
    );
  }, [contatos, grupos, grupoAtivoId, tempoPopUp, somLigado, somSelecionadoId, silencio, frasesExtras, registro]);

  useEffect(() => {
    setOuvintesSel(null);
  }, [grupoAtivoId]);

  useEffect(() => {
    if (MODO_DEMO) return;
    entrarAnonimo().catch(() => {});
  }, []);

  useEffect(() => {
    if (MODO_DEMO || !perfil?.numero) return;
    let vivo = true;
    registrarTokenFcm()
      .then((token) => {
        if (vivo && token) salvarTokenFcm(perfil.numero, token).catch(() => {});
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [perfil?.numero]);

  useEffect(() => {
    if (MODO_DEMO || !perfil?.numero) return;
    let parar = () => {};
    let cancelado = false;
    ouvirPedidos(perfil.numero, setPedidos)
      .then((f) => {
        if (cancelado) f();
        else parar = f;
      })
      .catch(() => {});
    return () => {
      cancelado = true;
      parar();
    };
  }, [perfil?.numero]);

  useEffect(() => {
    if (MODO_DEMO || !perfil?.numero) return;
    setContatos((cs) => {
      let mudou = false;
      const lista = [...cs];
      for (const p of pedidos) {
        const outroNumero = p.de === perfil.numero ? p.para : p.de;
        if (!outroNumero) continue;
        const outroNome =
          p.de === perfil.numero
            ? p.nomePara || formatarNumero(outroNumero)
            : p.nomeDe || formatarNumero(outroNumero);
        const idx = lista.findIndex((c) => c.numero === outroNumero);
        if (p.status === 'aprovado') {
          if (idx >= 0 && !lista[idx].aprovado) {
            lista[idx] = { ...lista[idx], aprovado: true, online: true };
            mudou = true;
          } else if (idx < 0) {
            lista.push({
              id: `n${outroNumero}`,
              nome: outroNome,
              numero: outroNumero,
              online: true,
              aprovado: true,
              silenciado: false,
            });
            mudou = true;
          }
        } else if (p.status === 'recusado') {
          if (idx >= 0 && !lista[idx].aprovado) {
            lista.splice(idx, 1);
            mudou = true;
          }
        } else if (p.status === 'pendente' && p.para === perfil.numero) {
          if (idx < 0) {
            lista.push({
              id: `n${outroNumero}`,
              nome: outroNome,
              numero: outroNumero,
              online: false,
              aprovado: false,
              silenciado: false,
            });
            mudou = true;
          }
        }
      }
      return mudou ? lista : cs;
    });
  }, [pedidos, perfil?.numero]);

  async function garantirFirestore() {
    if (dbRef.current) return dbRef.current;
    const { initializeApp, getApps, getApp } = await import('firebase/app');
    const { getFirestore } = await import('firebase/firestore');
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    dbRef.current = getFirestore(app);
    return dbRef.current;
  }

  useEffect(() => {
    if (MODO_DEMO || !perfil?.numero) return;
    let parar = () => {};
    let cancelado = false;

    (async () => {
      try {
        const db = await garantirFirestore();
        const { collection, onSnapshot, deleteDoc } = await import('firebase/firestore');
        const meuNumeroLimpo = String(perfil.numero).replace(/\D/g, '');
        const colRef = collection(db, 'recadoja-mensagens');

        const unsub = onSnapshot(colRef, (snap) => {
          for (const mudanca of snap.docChanges()) {
            if (mudanca.type !== 'added') continue;
            const dados = mudanca.doc.data();
            if (!dados) continue;

            if (dados.em && dados.em < inicioSessaoRef.current - 20000) continue;

            const listaPara = Array.isArray(dados.para)
              ? dados.para.map((n) => String(n).replace(/\D/g, ''))
              : [];

            if (!listaPara.includes(meuNumeroLimpo)) continue;
            if (String(dados.de || '').replace(/\D/g, '') === meuNumeroLimpo) continue;

            const remetenteNome = dados.deNome || formatarNumero(dados.de) || 'Alguém';

            if (estaEmSilencio() || contatoEstaSilenciado(remetenteNome, dados.de)) {
              registrarEvento(remetenteNome, 'mandou recado (silenciado)');
              continue;
            }

            if (dados.tipo === 'resposta') {
              if (somLigadoRef.current) tocarSomRespostaPorId(dados.respostaId);
              setRespostaRecebida({ quem: remetenteNome, texto: dados.texto });
              registrarEvento(remetenteNome, `respondeu: "${dados.texto}"`);
              setTimeout(() => setRespostaRecebida(null), 4500);
              deleteDoc(mudanca.doc.ref).catch(() => {});
              continue;
            }

            exibirPopUp({
              id: mudanca.doc.id,
              docRef: mudanca.doc.ref,
              de: dados.de,
              deNome: remetenteNome,
              texto: dados.texto,
              somId: dados.somId || 'campainha',
              em: dados.em,
            });
          }
        });

        if (cancelado) unsub();
        else parar = unsub;
      } catch (e) {}
    })();

    return () => {
      cancelado = true;
      parar();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perfil?.numero]);

  useEffect(() => {
    if (!popupAtivo) return;
    if (tempoPopUp <= 0) {
      setSegundosRestantes(0);
      return;
    }

    setSegundosRestantes(tempoPopUp);
    const timer = setInterval(() => {
      setSegundosRestantes((s) => {
        if (s <= 1) {
          clearInterval(timer);
          fecharPopUpAtual();
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [popupAtivo?.id, tempoPopUp]);

  function registrarEvento(quem, oQue) {
    setRegistro((r) => [{ id: Date.now() + Math.random(), quem, oQue, quando: horaAtual() }, ...r].slice(0, 40));
  }

  function estaEmSilencio() {
    const s = silencioRef.current;
    if (!s.ligado) return false;
    const d = new Date();
    const agoraMin = d.getHours() * 60 + d.getMinutes();
    const [hi, mi] = s.inicio.split(':').map(Number);
    const [hf, mf] = s.fim.split(':').map(Number);
    const ini = hi * 60 + mi;
    const fim = hf * 60 + mf;
    return ini < fim ? agoraMin >= ini && agoraMin < fim : agoraMin >= ini || agoraMin < fim;
  }

  function contatoEstaSilenciado(nome, numero) {
    const numLimpo = numero ? String(numero).replace(/\D/g, '') : '';
    const c = contatosRef.current.find(
      (x) => (numLimpo && String(x.numero || '').replace(/\D/g, '') === numLimpo) || x.nome === nome
    );
    return !!c?.silenciado;
  }

  function exibirPopUp(dados) {
    if (somLigadoRef.current) {
      tocarSonzinhoPorId(dados.somId || 'campainha');
    }
    if (navigator.vibrate) {
      try {
        navigator.vibrate([220, 90, 220]);
      } catch (e) {}
    }
    setPopupAtivo(dados);
    registrarEvento(dados.deNome, `exibiu na tela: "${dados.texto}"`);
  }

  function fecharPopUpAtual() {
    if (popupAtivo?.docRef) {
      import('firebase/firestore')
        .then(({ deleteDoc }) => deleteDoc(popupAtivo.docRef).catch(() => {}))
        .catch(() => {});
    }
    setPopupAtivo(null);
  }

  function selecionarSonzinho(id) {
    setSomSelecionadoId(id);
    if (somLigado) tocarSonzinhoPorId(id);
  }

  async function enviarMensagemNaTela(textoCustom, somCustomId) {
    const texto = String(textoCustom ?? mensagem).trim();
    const somParaEnviar = somCustomId || somSelecionadoId;

    if (!texto) {
      setFeedbackEnvio('Escreva uma mensagem curta antes de enviar.');
      return;
    }
    if (destinatariosValidos.length === 0) {
      setFeedbackEnvio('Marque pelo menos um contato acima para receber.');
      return;
    }

    setEnviando(true);
    setFeedbackEnvio('');

    try {
      if (MODO_DEMO) {
        registrarEvento('Você', `enviou: "${texto}"`);
        setMensagem('');
        setFeedbackEnvio(`Enviado com som "${SONZINHOS.find((s) => s.id === somParaEnviar)?.nome}"!`);
        setTimeout(() => {
          exibirPopUp({
            id: String(Date.now()),
            de: 'demo',
            deNome: destinatariosValidos[0]?.nome || 'Maxlene',
            texto,
            somId: somParaEnviar,
            em: Date.now(),
          });
        }, 550);
        return;
      }

      const db = await garantirFirestore();
      const { collection, addDoc } = await import('firebase/firestore');
      const listaNumeros = destinatariosValidos
        .map((c) => String(c.numero).replace(/\D/g, ''))
        .filter(Boolean);

      await addDoc(collection(db, 'recadoja-mensagens'), {
        tipo: 'aviso',
        de: String(perfil.numero).replace(/\D/g, ''),
        deNome: perfil.nome,
        para: listaNumeros,
        texto,
        somId: somParaEnviar,
        em: Date.now(),
      });

      registrarEvento('Você', `enviou para ${destinatariosValidos.map((c) => c.nome).join(', ')}: "${texto}"`);
      setMensagem('');
      setFeedbackEnvio(`Saltou na tela de ${destinatariosValidos.map((c) => c.nome).join(', ')}!`);
      setTimeout(() => setFeedbackEnvio(''), 3500);
    } catch (e) {
      setFeedbackEnvio('Erro ao enviar. Verifique sua conexão.');
    } finally {
      setEnviando(false);
    }
  }

  async function enviarRespostaRapida(resp) {
    const destinoNumero = popupAtivo?.de;
    const destinoNome = popupAtivo?.deNome || 'Contato';
    fecharPopUpAtual();
    if (somLigado) tocarSomRespostaPorId(resp.id);
    registrarEvento('Você', `respondeu para ${destinoNome}: "${resp.texto}"`);

    if (MODO_DEMO || !perfil?.numero || !destinoNumero) return;
    try {
      const db = await garantirFirestore();
      const { collection, addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, 'recadoja-mensagens'), {
        tipo: 'resposta',
        de: String(perfil.numero).replace(/\D/g, ''),
        deNome: perfil.nome,
        para: [String(destinoNumero).replace(/\D/g, '')],
        respostaId: resp.id,
        texto: resp.texto,
        em: Date.now(),
      });
    } catch (e) {}
  }

  async function entrarComPin() {
    const nome = nomeCadastro.trim();
    const numero = normalizarNumero(numeroCadastro);
    const pin = pinCadastro.replace(/\D/g, '');

    if (nome.length < 2) {
      setErroCadastro('Digite o seu nome.');
      return;
    }
    if (!numero || numero.length < 12) {
      setErroCadastro('Digite o número com DDD, ex.: (32) 98840-0421.');
      return;
    }
    if (pin.length !== 6) {
      setErroCadastro('Digite um PIN de 6 números.');
      return;
    }

    setErroCadastro('');
    setEntrandoConta(true);
    try {
      const res = await entrarOuCadastrarComPin({ nome, numero, pin });
      await criarPerfilFirestore({ numero: res.numero, nome });
      const novoPerfil = { numero: res.numero, nome, uid: res.user?.uid || null };
      salvarPerfil(novoPerfil);
      setPerfil(novoPerfil);
      setPinCadastro('');
    } catch (e) {
      setErroCadastro(`Não consegui entrar: ${e.message || e.code || e}`);
    } finally {
      setEntrandoConta(false);
    }
  }

  async function adicionarContatoPorNumero() {
    const n = normalizarNumero(numeroNovoContato);
    if (!n || n.length < 12) {
      setMsgContato('Digite o número com DDD, ex.: (32) 98840-0421.');
      return;
    }
    if (n === perfil.numero) {
      setMsgContato('Esse é o seu próprio número.');
      return;
    }
    setBuscandoContato(true);
    setMsgContato('');
    try {
      const achado = await buscarUsuario(n);
      if (!achado) {
        setMsgContato('Esse número ainda não cadastrou no aplicativo.');
        return;
      }
      await enviarPedidoContato({
        meuNumero: perfil.numero,
        meuNome: perfil.nome,
        numero: n,
        nomeOutro: achado.nome,
      });
      setContatos((cs) =>
        cs.some((c) => c.numero === n)
          ? cs
          : [
              ...cs,
              {
                id: `n${n}`,
                nome: achado.nome || formatarNumero(n),
                numero: n,
                online: false,
                aprovado: false,
                silenciado: false,
              },
            ]
      );
      setMsgContato(`Pedido enviado para ${achado.nome || formatarNumero(n)}.`);
      setNumeroNovoContato('');
    } catch (e) {
      setMsgContato('Erro ao enviar pedido. Tente novamente.');
    } finally {
      setBuscandoContato(false);
    }
  }

  function alternarOuvinte(ch) {
    const todos = destinatariosDoGrupo.map(chaveContato);
    const atual = ouvintesSel === null ? todos : ouvintesSel;
    const novo = atual.includes(ch) ? atual.filter((x) => x !== ch) : [...atual, ch];
    setOuvintesSel(novo);
  }

  function alternarMembroGrupo(grupoId, chave) {
    setGrupos((gs) =>
      gs.map((g) => {
        if (g.id !== grupoId) return g;
        const atuais = Array.isArray(g.membros) ? g.membros : [];
        const existe = atuais.includes(chave);
        return {
          ...g,
          membros: existe ? atuais.filter((x) => x !== chave) : [...atuais, chave],
        };
      })
    );
  }

  function adicionarGrupo() {
    const nome = novoGrupo.trim();
    if (!nome) return;
    let id = slugGrupo(nome);
    let n = 2;
    while (grupos.some((g) => g.id === id)) id = `${slugGrupo(nome)}-${n++}`;
    setGrupos((gs) => [...gs, { id, nome, membros: [] }]);
    setNovoGrupo('');
  }

  function adicionarFrasePersonalizada() {
    const t = novaFraseTexto.trim();
    if (!t) return;
    setFrasesExtras((prev) => [{ categoria: 'Minhas', texto: t, somId: somSelecionadoId }, ...prev]);
    setNovaFraseTexto('');
    setCategoriaFrase('Minhas');
  }

  function removerFrasePersonalizada(texto) {
    setFrasesExtras((prev) => prev.filter((f) => f.texto !== texto));
  }

  const todasAsFrases = [...frasesExtras, ...FRASES_PRONTAS];

  if (precisaCadastro) {
    return (
      <div className="min-h-dvh bg-[#051c16] text-white flex flex-col max-w-lg mx-auto px-4 pt-10 pb-6">
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Zap className="w-7 h-7 text-white" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold leading-none">Recado Já</h1>
            <p className="text-xs text-emerald-300/80 mt-0.5">Mensagens e sonzinhos na tela</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <h2 className="text-xl font-extrabold">Entre com seu número</h2>
          <p className="text-sm text-emerald-200/80">
            Seus contatos aprovados poderão fazer um recado curto com sonzinho saltar direto na sua tela.
          </p>
          <input
            value={nomeCadastro}
            onChange={(e) => setNomeCadastro(e.target.value)}
            placeholder="Seu nome, ex.: Paulo"
            className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
          />
          <input
            value={numeroCadastro}
            onChange={(e) => setNumeroCadastro(e.target.value)}
            placeholder="Número com DDD, ex.: (32) 98840-0421"
            inputMode="tel"
            className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
          />
          <input
            type="password"
            value={pinCadastro}
            onChange={(e) => setPinCadastro(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="PIN de 6 números, ex.: 123456"
            inputMode="numeric"
            maxLength={6}
            className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3 text-white tracking-widest placeholder:tracking-normal placeholder:text-white/40"
          />
          {erroCadastro && <p className="text-sm text-rose-300 font-bold">{erroCadastro}</p>}
          <button
            onClick={entrarComPin}
            disabled={entrandoConta}
            className="w-full py-3.5 rounded-xl bg-orange-500 font-extrabold text-lg disabled:opacity-50 shadow-lg shadow-orange-500/30"
          >
            {entrandoConta ? 'Entrando…' : 'Entrar no Recado Já'}
          </button>
        </div>
      </div>
    );
  }

  const somDoPopup = SONZINHOS.find((s) => s.id === popupAtivo?.somId) || SONZINHOS[0];

  return (
    <div className="min-h-dvh bg-[#051c16] text-white flex flex-col max-w-lg mx-auto relative">
      {/* POP-UP GIGANTE AUTOMÁTICO EM TELA CHEIA */}
      {popupAtivo && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-orange-600 via-orange-500 to-amber-600 p-5 flex flex-col justify-between text-white">
          <div className="flex items-center justify-between pt-2">
            <span className="px-3 py-1 rounded-full bg-black/25 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
              <span>{somDoPopup.emoji}</span> {somDoPopup.nome}
            </span>
            <button
              type="button"
              onClick={fecharPopUpAtual}
              className="px-3 py-1 rounded-full bg-black/30 text-xs font-extrabold flex items-center gap-1"
            >
              {tempoPopUp > 0 ? `Fecha em ${segundosRestantes}s` : 'Fechar'} <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-950/90 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/15 my-auto text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500 text-white font-black text-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              {popupAtivo.deNome.charAt(0).toUpperCase()}
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-orange-400">
              {popupAtivo.deNome} ENVIOU:
            </p>
            <p className="text-3xl sm:text-4xl font-black text-white leading-tight mt-3 break-words">
              "{popupAtivo.texto}"
            </p>
            <button
              type="button"
              onClick={() => tocarSonzinhoPorId(popupAtivo.somId)}
              className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-emerald-300"
            >
              <Volume2 className="w-4 h-4" /> Ouvir sonzinho de novo
            </button>
          </div>

          <div className="pb-4 space-y-2">
            <p className="text-xs font-extrabold text-center text-white/90">
              Responder com 1 toque (toca um sonzinho lá):
            </p>
            <div className="grid grid-cols-3 gap-2">
              {RESPOSTAS_RAPIDAS.map((r) => {
                const Icone =
                  {
                    ok: ThumbsUp,
                    'ja-vou': Zap,
                    'ja-ligo': Clock,
                    'nao-posso': UserX,
                    'tudo-bem': Smile,
                    obrigado: Heart,
                  }[r.id] || Check;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => enviarRespostaRapida(r)}
                    className="py-3 rounded-2xl bg-slate-950/85 hover:bg-slate-950 text-white font-extrabold text-xs flex flex-col items-center gap-1 shadow-lg active:scale-95 transition"
                  >
                    <Icone className="w-5 h-5 text-emerald-300" />
                    {r.texto}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Cabeçalho */}
      <header
        className="px-4 pt-6 pb-3 flex items-center justify-between"
        style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="w-11 h-11 rounded-2xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/25">
            <Zap className="w-6 h-6 text-white" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold leading-none">Recado Já</h1>
            <p className="text-xs text-emerald-300/80">Mensagens e sonzinhos na tela</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSomLigado((s) => !s)}
          className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
            somLigado
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : 'bg-white/5 text-white/50 border-white/10'
          }`}
        >
          {somLigado ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {somLigado ? 'Sonzinhos ON' : 'Mudo'}
        </button>
      </header>

      <main className="flex-1 px-4 pb-4 overflow-y-auto">
        {aba === 'enviar' && (
          <div className="space-y-4">
            {respostaRecebida && (
              <div className="bg-emerald-500 text-slate-950 rounded-2xl p-4 text-center shadow-xl">
                <p className="text-xs font-bold opacity-75">{respostaRecebida.quem} respondeu na hora:</p>
                <p className="text-2xl font-black">{respostaRecebida.texto}</p>
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto pb-1">
              {grupos.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setGrupoAtivoId(g.id)}
                  className={`shrink-0 px-4 py-2 rounded-full font-bold text-sm border ${
                    g.id === grupoAtivoId
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-white/5 text-emerald-100 border-white/10'
                  }`}
                >
                  {g.nome}
                </button>
              ))}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <p className="text-xs font-bold text-emerald-300">
                Quem vai receber o aviso na tela ({destinatariosValidos.length} marcado
                {destinatariosValidos.length === 1 ? '' : 's'}):
              </p>
              {destinatariosDoGrupo.length === 0 ? (
                <p className="text-xs text-emerald-200/60 mt-1">
                  Nenhum participante neste grupo. Vá em <strong>Ajustes &gt; Gerenciar grupos</strong> para adicionar contatos aprovados.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {destinatariosDoGrupo.map((c) => {
                    const ch = chaveContato(c);
                    const marcado = ouvintesSel === null || ouvintesSel.includes(ch);
                    return (
                      <li key={ch}>
                        <button
                          type="button"
                          onClick={() => alternarOuvinte(ch)}
                          className="w-full flex items-center gap-2 text-left text-sm"
                        >
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              marcado
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                : 'border-white/30 text-transparent'
                            }`}
                          >
                            ✓
                          </span>
                          <span className="font-bold">{c.nome}</span>
                          {c.numero && (
                            <span className="text-xs text-emerald-200/50">{formatarNumero(c.numero)}</span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Music className="w-4 h-4 text-orange-400" /> Escolha o sonzinho do aviso:
                </p>
                <span className="text-[11px] text-emerald-200/60">Toque para ouvir</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {SONZINHOS.map((s) => {
                  const ativo = s.id === somSelecionadoId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selecionarSonzinho(s.id)}
                      className={`shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition active:scale-95 ${
                        ativo
                          ? 'bg-orange-500 text-white border-orange-400 shadow-lg shadow-orange-500/25'
                          : 'bg-white/5 text-emerald-100/80 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <span>{s.emoji}</span>
                      <span>{s.nome}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-emerald-300">
                  Escreva o aviso curto (salta na tela com {somAtualObj.emoji} {somAtualObj.nome}):
                </label>
                <span className="text-xs text-emerald-200/50">{mensagem.length}/100</span>
              </div>
              <textarea
                rows={3}
                maxLength={100}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Ex.: Cheguei aqui na porta!"
                className="w-full bg-black/30 border border-white/15 focus:border-orange-400 focus:outline-none rounded-xl p-3 text-base font-bold text-white placeholder:text-white/35 resize-none"
              />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-emerald-200/70 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Frases prontas ({todasAsFrases.length}) — toque para enviar na hora:
                  </p>
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {['Todas', 'Minhas', 'Chegada', 'Urgente', 'Família', 'Compras', 'Carro', 'Trabalho', 'Rápidas'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoriaFrase(cat)}
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                          categoriaFrase === cat
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : 'bg-white/5 text-emerald-100/70 border-white/10'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>

                <div className="flex gap-1.5">
                  <input
                    value={novaFraseTexto}
                    onChange={(e) => setNovaFraseTexto(e.target.value)}
                    maxLength={80}
                    placeholder="Criar sua frase rápida…"
                    className="flex-1 bg-black/25 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-white/35"
                  />
                  <button
                    type="button"
                    onClick={adicionarFrasePersonalizada}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Salvar
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                  {todasAsFrases
                    .filter((item) => categoriaFrase === 'Todas' || item.categoria === categoriaFrase)
                    .map((item) => {
                      const somItem = SONZINHOS.find((s) => s.id === item.somId);
                      const ehMinha = item.categoria === 'Minhas';
                      return (
                        <div key={item.texto} className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => enviarMensagemNaTela(item.texto, item.somId)}
                            className={`text-xs font-semibold bg-white/5 hover:bg-white/15 border border-white/10 px-3 py-1.5 text-emerald-100 active:scale-95 transition flex items-center gap-1.5 text-left ${
                              ehMinha ? 'rounded-l-xl border-r-0' : 'rounded-xl'
                            }`}
                          >
                            <span>{somItem?.emoji}</span>
                            <span>{item.texto}</span>
                          </button>
                          {ehMinha && (
                            <button
                              type="button"
                              onClick={() => removerFrasePersonalizada(item.texto)}
                              className="bg-white/5 hover:bg-rose-500/20 border border-white/10 border-l-0 rounded-r-xl px-2 py-1.5 text-rose-300 text-xs"
                              title="Remover frase"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              <button
                type="button"
                disabled={enviando}
                onClick={() => enviarMensagemNaTela()}
                className="w-full py-4 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-98 disabled:opacity-50 font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-orange-500/30 transition"
              >
                <Send className="w-5 h-5" />
                {enviando ? 'ENVIANDO…' : `ENVIAR COM ${somAtualObj.nome.toUpperCase()}`}
              </button>

              {feedbackEnvio && (
                <p className="text-xs text-center font-bold text-emerald-300">{feedbackEnvio}</p>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-emerald-300">Últimos avisos (sem bate-papo)</p>
                {registro.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRegistro([])}
                    className="text-xs text-emerald-200/60 underline"
                  >
                    Limpar
                  </button>
                )}
              </div>
              {registro.length === 0 ? (
                <p className="text-xs text-emerald-200/60">Nenhum recado enviado ou recebido ainda.</p>
              ) : (
                <ul className="space-y-1.5">
                  {registro.slice(0, 6).map((r) => (
                    <li key={r.id} className="flex items-center justify-between text-xs gap-2">
                      <span>
                        <strong>{r.quem}</strong> <span className="text-emerald-200/75">{r.oQue}</span>
                      </span>
                      <span className="text-emerald-200/50 shrink-0">{r.quando}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {aba === 'contatos' && (
          <div className="space-y-3">
            <p className="text-sm text-emerald-200/80">
              Apenas contatos aprovados dos dois lados podem abrir um pop-up com sonzinho na sua tela.
            </p>
            {contatos.map((c) => {
              const pendenteRec =
                !MODO_DEMO && c.numero
                  ? pedidos.find((p) => p.de === c.numero && p.para === perfil?.numero && p.status === 'pendente')
                  : null;
              const pendenteEnv =
                !MODO_DEMO && c.numero
                  ? pedidos.find((p) => p.de === perfil?.numero && p.para === c.numero && p.status === 'pendente')
                  : null;

              return (
                <div key={c.id} className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-lg ${
                      c.aprovado ? 'bg-emerald-500/25 text-emerald-300' : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {c.nome.charAt(0)}
                  </span>
                  <div className="flex-1">
                    <p className="font-bold">{c.nome}</p>
                    <p className="text-xs text-emerald-200/60">
                      {c.numero ? `${formatarNumero(c.numero)} • ` : ''}
                      {c.aprovado ? 'Aprovado' : 'Aguardando aprovação'} • {c.silenciado ? 'Silenciado' : 'Ativo'}
                    </p>
                  </div>

                  {pendenteRec ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() =>
                          responderPedido({ meuNumero: perfil.numero, numeroOutro: pendenteRec.de, status: 'aprovado' })
                        }
                        className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1"
                      >
                        <Check className="w-4 h-4" /> Aprovar
                      </button>
                      <button
                        onClick={() =>
                          responderPedido({ meuNumero: perfil.numero, numeroOutro: pendenteRec.de, status: 'recusado' })
                        }
                        className="px-3 py-2 rounded-xl bg-white/10 font-bold text-xs"
                      >
                        Recusar
                      </button>
                    </div>
                  ) : pendenteEnv ? (
                    <span className="text-xs text-amber-300 font-bold">Aguardando</span>
                  ) : (
                    <button
                      onClick={() =>
                        setContatos((cs) =>
                          cs.map((x) => (x.id === c.id ? { ...x, silenciado: !x.silenciado } : x))
                        )
                      }
                      className={`p-2.5 rounded-xl ${
                        c.silenciado ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-white'
                      }`}
                    >
                      {c.silenciado ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>
                  )}
                </div>
              );
            })}

            {!MODO_DEMO && perfil && (
              <div className="space-y-2 pt-2">
                <div className="flex gap-2">
                  <input
                    value={numeroNovoContato}
                    onChange={(e) => setNumeroNovoContato(e.target.value)}
                    placeholder="Número com DDD, ex.: (32) 98840-0421"
                    inputMode="tel"
                    className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2.5 text-white placeholder:text-white/40"
                  />
                  <button
                    onClick={adicionarContatoPorNumero}
                    disabled={buscandoContato}
                    className="px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold flex items-center gap-1 disabled:opacity-50"
                  >
                    <UserPlus className="w-4 h-4" /> {buscandoContato ? 'Buscando…' : 'Convidar'}
                  </button>
                </div>
                {msgContato && <p className="text-xs text-amber-200">{msgContato}</p>}
              </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex items-start gap-2 text-xs text-emerald-200/80">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              Proteção contra spam: ninguém fora da sua lista aprovada consegue abrir aviso na sua tela.
            </div>
          </div>
        )}

        {aba === 'ajustes' && (
          <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
              <p className="font-bold">Sua conta</p>
              {perfil ? (
                <>
                  <p className="text-sm">
                    <strong>{perfil.nome}</strong> • {formatarNumero(perfil.numero)}
                  </p>
                  <button
                    onClick={() => {
                      apagarPerfil();
                      setPerfil(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-white/10 font-bold text-sm mt-2"
                  >
                    Sair desta conta
                  </button>
                </>
              ) : (
                <p className="text-xs text-emerald-200/70">Rodando em modo demonstração local.</p>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <p className="font-bold flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-400" /> Tempo do aviso na tela
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  [5, 'Fecha em 5s'],
                  [10, 'Fecha em 10s'],
                  [0, 'Até clicar OK'],
                ].map(([seg, label]) => (
                  <button
                    key={seg}
                    onClick={() => setTempoPopUp(seg)}
                    className={`py-2.5 rounded-xl text-xs font-bold border ${
                      tempoPopUp === seg
                        ? 'bg-orange-500 text-white border-orange-400'
                        : 'bg-white/5 border-white/10 text-emerald-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  exibirPopUp({
                    id: 'teste',
                    de: '0',
                    deNome: 'Teste do Sistema',
                    texto: 'É assim que o aviso salta na tela com sonzinho!',
                    somId: somSelecionadoId,
                    em: Date.now(),
                  })
                }
                className="w-full py-2.5 rounded-xl bg-white/10 font-bold text-xs flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4 text-orange-400" /> Testar Pop-up Agora
              </button>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <p className="font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" /> Horário de silêncio
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm">Não saltar na tela nesse horário</span>
                <button
                  onClick={() => setSilencio((s) => ({ ...s, ligado: !s.ligado }))}
                  className={`w-14 h-8 rounded-full p-1 transition-colors ${
                    silencio.ligado ? 'bg-emerald-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white transition-transform ${
                      silencio.ligado ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>
              {silencio.ligado && (
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="time"
                    value={silencio.inicio}
                    onChange={(e) => setSilencio((s) => ({ ...s, inicio: e.target.value }))}
                    className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white"
                  />
                  <span>até</span>
                  <input
                    type="time"
                    value={silencio.fim}
                    onChange={(e) => setSilencio((s) => ({ ...s, fim: e.target.value }))}
                    className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              )}
              {silencio.ligado && estaEmSilencio() && (
                <p className="text-xs text-amber-300 flex items-center gap-1">
                  <BellOff className="w-4 h-4" /> Agora está no horário de silêncio.
                </p>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
              <p className="font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" /> Gerenciar grupos
              </p>
              {grupos.map((g) => {
                const membrosGrupo = Array.isArray(g.membros) ? g.membros : [];
                return (
                  <div key={g.id} className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2.5">
                    <div className="flex items-center gap-2">
                      {editandoGrupo === g.id ? (
                        <>
                          <input
                            value={nomeGrupoEdit}
                            onChange={(e) => setNomeGrupoEdit(e.target.value)}
                            className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white"
                          />
                          <button
                            onClick={() => {
                              const nome = nomeGrupoEdit.trim();
                              if (nome) setGrupos((gs) => gs.map((x) => (x.id === g.id ? { ...x, nome } : x)));
                              setEditandoGrupo(null);
                            }}
                            className="p-2 rounded-xl bg-emerald-500 text-slate-950"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button onClick={() => setEditandoGrupo(null)} className="p-2 rounded-xl bg-white/10">
                            <X className="w-5 h-5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="flex-1 font-bold">{g.nome}</span>
                          <button
                            onClick={() => {
                              setEditandoGrupo(g.id);
                              setNomeGrupoEdit(g.nome);
                            }}
                            className="p-2 rounded-xl bg-white/10"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {grupos.length > 1 && (
                            <button
                              onClick={() => {
                                setGrupos((gs) => gs.filter((x) => x.id !== g.id));
                                if (grupoAtivoId === g.id) setGrupoAtivoId(grupos[0].id);
                              }}
                              className="p-2 rounded-xl bg-white/10 text-rose-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    <div className="pt-1 border-t border-white/10 flex flex-wrap gap-1.5">
                      {contatosAprovados.map((ct) => {
                        const ch = chaveContato(ct);
                        const noGrupo = membrosGrupo.includes(ch) || membrosGrupo.includes(ct.id);
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => alternarMembroGrupo(g.id, ch)}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1 ${
                              noGrupo
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                : 'bg-white/5 text-emerald-100/70 border-white/15'
                            }`}
                          >
                            {noGrupo ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            {ct.nome}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              <div className="flex gap-2">
                <input
                  value={novoGrupo}
                  onChange={(e) => setNovoGrupo(e.target.value)}
                  placeholder="Nome do novo grupo"
                  className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-white placeholder:text-white/40"
                />
                <button
                  onClick={adicionarGrupo}
                  className="px-4 rounded-xl bg-emerald-500 text-slate-950 font-bold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Criar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Barra inferior */}
      <nav
        className="grid grid-cols-3 border-t border-white/10 bg-[#03120e] px-2 pt-2"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        {[
          ['enviar', Zap, 'Enviar'],
          ['contatos', Users, 'Contatos'],
          ['ajustes', Settings, 'Ajustes'],
        ].map(([id, Icone, rotulo]) => (
          <button
            key={id}
            onClick={() => setAba(id)}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-bold ${
              aba === id ? 'text-orange-400' : 'text-emerald-200/60'
            }`}
          >
            <Icone className="w-6 h-6" />
            {rotulo}
          </button>
        ))}
      </nav>
    </div>
  );
}
