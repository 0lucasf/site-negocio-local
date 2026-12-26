// Parte da página: liga a lógica pura (contato.js) ao DOM.
// Tudo que a pessoa digita entra na página só via textContent.
import {
  HORARIOS,
  NUMERO_WHATSAPP,
  NOME_NEGOCIO,
  verificarHorario,
  mascaraTelefone,
  montarLinkWhatsApp,
  processarEnvio,
  listarEnvios,
  limparEnvios,
} from './contato.js';

const $ = (id) => document.getElementById(id);

function armazenamento() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// Botão do hero já aponta para o WhatsApp do negócio.
$('hero-whatsapp').href = montarLinkWhatsApp(
  NUMERO_WHATSAPP,
  `Olá, ${NOME_NEGOCIO}! Vim pelo site e quero fazer um pedido.`,
);

// Indicador "aberto agora / fechado" pelo horário local de quem visita.
function atualizarStatus() {
  const { aberto, mensagem } = verificarHorario(HORARIOS, new Date());
  for (const id of ['status-horario', 'status-horario-2']) {
    const el = $(id);
    el.textContent = (aberto ? '● ' : '○ ') + mensagem;
    el.className = 'status ' + (aberto ? 'aberto' : 'fechado');
  }
}
atualizarStatus();
setInterval(atualizarStatus, 60_000);

$('ano').textContent = String(new Date().getFullYear());

// Máscara do telefone enquanto digita.
const campoTelefone = $('telefone');
campoTelefone.addEventListener('input', () => {
  campoTelefone.value = mascaraTelefone(campoTelefone.value);
});

const CAMPOS = ['nome', 'telefone', 'assunto', 'mensagem'];

function mostrarErros(erros) {
  let primeiro = null;
  for (const campo of CAMPOS) {
    const mensagem = erros[campo] ?? '';
    $('erro-' + campo).textContent = mensagem;
    const entrada = $(campo);
    if (mensagem) {
      entrada.setAttribute('aria-invalid', 'true');
      if (!primeiro) primeiro = entrada;
    } else {
      entrada.removeAttribute('aria-invalid');
    }
  }
  const resumo = $('resumo-erros');
  const total = Object.keys(erros).length;
  if (total > 0) {
    resumo.textContent =
      total === 1
        ? 'Falta corrigir 1 campo do formulário.'
        : `Faltam corrigir ${total} campos do formulário.`;
    resumo.hidden = false;
  } else {
    resumo.textContent = '';
    resumo.hidden = true;
  }
  return primeiro;
}

function mostrarEnviadas() {
  const lista = listarEnvios(armazenamento());
  const ul = $('lista-enviadas');
  ul.textContent = '';
  for (const envio of [...lista].reverse()) {
    const li = document.createElement('li');
    const quando = document.createElement('div');
    quando.className = 'quando';
    const data = new Date(envio.enviadoEm);
    quando.textContent = Number.isNaN(data.getTime())
      ? envio.enviadoEm
      : data.toLocaleString('pt-BR');
    const corpo = document.createElement('div');
    corpo.textContent = `${envio.nome} (${mascaraTelefone(envio.telefone ?? '')}) — ${envio.assunto}\n${envio.mensagem}`;
    li.appendChild(quando);
    li.appendChild(corpo);
    ul.appendChild(li);
  }
  $('enviadas-vazio').hidden = lista.length > 0;
  $('limpar-enviadas').hidden = lista.length === 0;
}
mostrarEnviadas();

$('limpar-enviadas').addEventListener('click', () => {
  limparEnvios(armazenamento());
  mostrarEnviadas();
});

$('form-contato').addEventListener('submit', (evento) => {
  evento.preventDefault();

  const resultado = processarEnvio(
    {
      nome: $('nome').value,
      telefone: $('telefone').value,
      assunto: $('assunto').value,
      mensagem: $('mensagem').value,
      site: $('site').value,
    },
    { storage: armazenamento() },
  );

  if (resultado.spam) {
    // Honeypot preenchido: finge sucesso e não envia nada.
    $('link-whatsapp').href = '#contato';
    $('link-email').href = '#contato';
    $('sucesso').hidden = false;
    $('sucesso-texto').textContent = 'Mensagem registrada. Obrigado pelo contato!';
    return;
  }

  if (!resultado.ok) {
    $('sucesso').hidden = true;
    const primeiro = mostrarErros(resultado.erros);
    if (primeiro) primeiro.focus();
    return;
  }

  mostrarErros({});
  $('link-whatsapp').href = resultado.linkWhatsApp;
  $('link-email').href = resultado.linkEmail;
  $('sucesso-texto').textContent = resultado.copiadoNesteNavegador
    ? 'Abrimos o WhatsApp com a mensagem preenchida — é só conferir e apertar enviar por lá. Uma cópia ficou salva neste navegador (veja abaixo). Se a janela não abriu, use um dos botões.'
    : 'Abrimos o WhatsApp com a mensagem preenchida — é só conferir e apertar enviar por lá. Se a janela não abriu, use um dos botões abaixo.';
  $('sucesso').hidden = false;
  mostrarEnviadas();
  window.open(resultado.linkWhatsApp, '_blank', 'noopener');
});
