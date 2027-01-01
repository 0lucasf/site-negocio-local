// Lógica pura do site: validação, máscara, links e horário de funcionamento.
// Sem acesso ao DOM aqui, para dar para testar com node:test.
//
// Para adaptar a um negócio real, troque só as constantes abaixo
// (número, e-mail e horários) e os textos do index.html.

// Número de EXEMPLO (fictício). Troque pelo WhatsApp real do negócio,
// só dígitos, com código do país e DDD: 55 + DDD + número.
export const NUMERO_WHATSAPP = '5587999990000';

// E-mail de EXEMPLO. Troque pelo e-mail real do negócio.
export const EMAIL_CONTATO = 'contato@exemplo.com';

export const NOME_NEGOCIO = 'Padaria Pão Dourado';

// Horários por dia da semana (0 = domingo ... 6 = sábado).
// Cada dia é uma lista de intervalos [abre, fecha] em "HH:MM";
// lista vazia = fechado o dia todo. Dá para ter horário quebrado,
// por exemplo [['08:00', '12:00'], ['14:00', '18:00']].
export const HORARIOS = [
  [], // domingo: fechado
  [['06:00', '19:00']], // segunda
  [['06:00', '19:00']],
  [['06:00', '19:00']],
  [['06:00', '19:00']],
  [['06:00', '19:00']], // sexta
  [['06:00', '13:00']], // sábado
];

export const ASSUNTOS = [
  'Encomenda de bolo',
  'Encomenda de salgados',
  'Pães e produtos do dia',
  'Orçamento para festa',
  'Outro assunto',
];

export const LIMITES = {
  nomeMin: 2,
  nomeMax: 80,
  mensagemMin: 10,
  mensagemMax: 1000,
  enviosSalvos: 20,
};

export const CHAVE_ENVIOS = 'site-negocio-local:mensagens:v1';

export function apenasDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

// Remove o código do país (55) quando a pessoa digita o número completo.
function semCodigoPais(digitos) {
  if (digitos.length > 11 && digitos.startsWith('55')) {
    return digitos.slice(2);
  }
  return digitos;
}

export function validarNome(nome) {
  const limpo = String(nome ?? '').trim().replace(/\s+/g, ' ');
  if (limpo.length < LIMITES.nomeMin) {
    return { ok: false, erro: 'Informe seu nome (pelo menos 2 letras).' };
  }
  if (limpo.length > LIMITES.nomeMax) {
    return { ok: false, erro: `O nome pode ter no máximo ${LIMITES.nomeMax} caracteres.` };
  }
  return { ok: true, valor: limpo };
}

// Os 67 DDDs que existem no Brasil (plano de numeração da Anatel).
// Faixa 11-99 não basta: 20, 23, 30, 52, 72, 90 etc. não são DDD de
// lugar nenhum, e telefone com DDD inventado é retorno impossível
// para o negócio.
const DDDS_VALIDOS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19,
  21, 22, 24, 27, 28,
  31, 32, 33, 34, 35, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55,
  61, 62, 63, 64, 65, 66, 67, 68, 69,
  71, 73, 74, 75, 77, 79,
  81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

export function validarTelefone(telefone) {
  const digitos = semCodigoPais(apenasDigitos(telefone));
  if (digitos.length !== 10 && digitos.length !== 11) {
    return { ok: false, erro: 'Informe um telefone com DDD, por exemplo (87) 99999-0000.' };
  }
  const ddd = Number(digitos.slice(0, 2));
  if (!DDDS_VALIDOS.has(ddd)) {
    return { ok: false, erro: 'O DDD não parece válido. Confira o número.' };
  }
  const numero = digitos.slice(2);
  if (digitos.length === 11 && !numero.startsWith('9')) {
    return { ok: false, erro: 'Celular com 9 dígitos precisa começar com 9.' };
  }
  if (digitos.length === 10 && !/^[2-5]/.test(numero)) {
    return { ok: false, erro: 'Telefone fixo precisa começar com dígito de 2 a 5.' };
  }
  if (/^(\d)\1+$/.test(numero)) {
    return { ok: false, erro: 'Esse número não parece válido. Confira e tente de novo.' };
  }
  return { ok: true, valor: digitos };
}

export function validarMensagem(mensagem) {
  const limpa = String(mensagem ?? '').trim();
  if (limpa.length < LIMITES.mensagemMin) {
    return { ok: false, erro: `Escreva uma mensagem com pelo menos ${LIMITES.mensagemMin} caracteres.` };
  }
  if (limpa.length > LIMITES.mensagemMax) {
    return { ok: false, erro: `A mensagem pode ter no máximo ${LIMITES.mensagemMax} caracteres.` };
  }
  return { ok: true, valor: limpa };
}

export function validarAssunto(assunto) {
  if (!ASSUNTOS.includes(assunto)) {
    return { ok: false, erro: 'Escolha um assunto da lista.' };
  }
  return { ok: true, valor: assunto };
}

// Máscara progressiva: (87) 9 9999-0000 conforme a pessoa digita.
export function mascaraTelefone(valor) {
  const digitos = semCodigoPais(apenasDigitos(valor)).slice(0, 11);
  if (digitos.length === 0) return '';
  if (digitos.length <= 2) return `(${digitos}`;
  const ddd = digitos.slice(0, 2);
  const resto = digitos.slice(2);
  if (resto.length <= 5) return `(${ddd}) ${resto}`;
  if (digitos.length === 10) {
    // Fixo completo: 4 + 4.
    return `(${ddd}) ${resto.slice(0, 4)}-${resto.slice(4)}`;
  }
  // Celular (completo ou ainda digitando): 5 + restante.
  return `(${ddd}) ${resto.slice(0, 5)}-${resto.slice(5)}`;
}

export function validarFormulario(dados) {
  const nome = validarNome(dados?.nome);
  const telefone = validarTelefone(dados?.telefone);
  const assunto = validarAssunto(dados?.assunto);
  const mensagem = validarMensagem(dados?.mensagem);

  const erros = {};
  if (!nome.ok) erros.nome = nome.erro;
  if (!telefone.ok) erros.telefone = telefone.erro;
  if (!assunto.ok) erros.assunto = assunto.erro;
  if (!mensagem.ok) erros.mensagem = mensagem.erro;

  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }
  return {
    ok: true,
    erros: {},
    dados: {
      nome: nome.valor,
      telefone: telefone.valor,
      assunto: assunto.valor,
      mensagem: mensagem.valor,
    },
  };
}

export function montarMensagem(dados) {
  return [
    `Olá, ${NOME_NEGOCIO}! Meu nome é ${dados.nome}.`,
    `Assunto: ${dados.assunto}`,
    `Meu telefone: ${mascaraTelefone(dados.telefone)}`,
    '',
    dados.mensagem,
  ].join('\n');
}

// O link é montado só com o número da constante + texto codificado.
export function montarLinkWhatsApp(numero, texto) {
  const digitos = apenasDigitos(numero);
  return `https://wa.me/${digitos}?text=${encodeURIComponent(texto)}`;
}

export function montarLinkEmail(email, assunto, corpo) {
  const params = `subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  return `mailto:${email}?${params}`;
}

// --- Horário de funcionamento ---

function paraMinutos(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// Diz se está aberto no instante `data` (horário local de quem visita)
// e monta a frase do indicador. Abrir às 06:00 = aberto às 06:00;
// fechar às 19:00 = fechado às 19:00.
export function verificarHorario(horarios, data) {
  const dia = data.getDay();
  const agora = data.getHours() * 60 + data.getMinutes();
  const intervalosHoje = horarios[dia] ?? [];

  for (const [abre, fecha] of intervalosHoje) {
    if (agora >= paraMinutos(abre) && agora < paraMinutos(fecha)) {
      return { aberto: true, mensagem: `Aberto agora · fecha às ${fecha}` };
    }
  }

  // Ainda abre hoje?
  for (const [abre] of intervalosHoje) {
    if (agora < paraMinutos(abre)) {
      return { aberto: false, mensagem: `Fechado agora · abre hoje às ${abre}` };
    }
  }

  // Procura o próximo dia com horário (no máximo uma semana).
  for (let passo = 1; passo <= 7; passo++) {
    const proximo = (dia + passo) % 7;
    const intervalos = horarios[proximo] ?? [];
    if (intervalos.length > 0) {
      const quando = passo === 1 ? 'amanhã' : DIAS[proximo];
      return {
        aberto: false,
        mensagem: `Fechado agora · abre ${quando} às ${intervalos[0][0]}`,
      };
    }
  }

  return { aberto: false, mensagem: 'Fechado' };
}

export function estaAberto(horarios, data) {
  return verificarHorario(horarios, data).aberto;
}

// --- Cópia dos envios neste navegador ---

export function listarEnvios(storage) {
  try {
    const bruto = storage?.getItem(CHAVE_ENVIOS);
    if (!bruto) return [];
    const lista = JSON.parse(bruto);
    if (!Array.isArray(lista)) return [];
    return lista.filter(
      (item) =>
        item &&
        typeof item.nome === 'string' &&
        typeof item.mensagem === 'string' &&
        typeof item.enviadoEm === 'string',
    );
  } catch {
    return [];
  }
}

export function salvarEnvio(storage, envio, limite = LIMITES.enviosSalvos) {
  const lista = [...listarEnvios(storage), envio].slice(-limite);
  try {
    storage?.setItem(CHAVE_ENVIOS, JSON.stringify(lista));
    return { ok: true, total: lista.length };
  } catch {
    // Armazenamento bloqueado ou cheio: o envio pelo WhatsApp continua valendo.
    return { ok: false, total: lista.length };
  }
}

export function limparEnvios(storage) {
  try {
    storage?.removeItem(CHAVE_ENVIOS);
  } catch {
    // Sem armazenamento disponível, não há o que limpar.
  }
}

// Fluxo completo do envio, sem DOM: honeypot, validação, links e cópia local.
// `site` é o campo escondido anti-spam: pessoa de verdade não o preenche.
export function processarEnvio(dados, { storage, agora = new Date() } = {}) {
  if (String(dados?.site ?? '').trim() !== '') {
    return { ok: false, spam: true, erros: {} };
  }

  const validacao = validarFormulario(dados);
  if (!validacao.ok) {
    return { ok: false, spam: false, erros: validacao.erros };
  }

  const limpos = validacao.dados;
  const texto = montarMensagem(limpos);
  const envio = { ...limpos, enviadoEm: agora.toISOString() };
  const salvou = salvarEnvio(storage, envio);

  return {
    ok: true,
    spam: false,
    erros: {},
    dados: limpos,
    texto,
    linkWhatsApp: montarLinkWhatsApp(NUMERO_WHATSAPP, texto),
    linkEmail: montarLinkEmail(EMAIL_CONTATO, `${limpos.assunto} — pelo site`, texto),
    copiadoNesteNavegador: salvou.ok,
  };
}
