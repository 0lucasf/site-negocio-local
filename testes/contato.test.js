import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  HORARIOS,
  NUMERO_WHATSAPP,
  CHAVE_ENVIOS,
  validarNome,
  validarTelefone,
  validarMensagem,
  validarAssunto,
  validarFormulario,
  mascaraTelefone,
  montarMensagem,
  montarLinkWhatsApp,
  montarLinkEmail,
  verificarHorario,
  estaAberto,
  listarEnvios,
  salvarEnvio,
  limparEnvios,
  processarEnvio,
} from '../js/contato.js';

function storageFalso(inicial = {}) {
  const dados = new Map(Object.entries(inicial));
  return {
    getItem: (chave) => (dados.has(chave) ? dados.get(chave) : null),
    setItem: (chave, valor) => dados.set(chave, String(valor)),
    removeItem: (chave) => dados.delete(chave),
    dados,
  };
}

const VALIDO = {
  nome: 'Maria Silva',
  telefone: '(87) 99999-1234',
  assunto: 'Encomenda de bolo',
  mensagem: 'Quero um bolo de chocolate de 2 kg para sábado.',
  site: '',
};

// --- Telefone ---

test('telefone celular com máscara é válido e vira só dígitos', () => {
  const r = validarTelefone('(87) 99999-1234');
  assert.equal(r.ok, true);
  assert.equal(r.valor, '87999991234');
});

test('telefone celular sem máscara e com código do país é válido', () => {
  assert.equal(validarTelefone('87999991234').ok, true);
  assert.equal(validarTelefone('+55 87 99999-1234').valor, '87999991234');
});

test('telefone fixo válido', () => {
  assert.equal(validarTelefone('(87) 3771-1234').ok, true);
});

test('telefone sem DDD é recusado', () => {
  assert.equal(validarTelefone('99999-1234').ok, false);
});

test('DDD inválido é recusado', () => {
  assert.equal(validarTelefone('(00) 99999-1234').ok, false);
  assert.equal(validarTelefone('(10) 99999-1234').ok, false);
});

test('celular de 11 dígitos sem começar com 9 é recusado', () => {
  assert.equal(validarTelefone('(87) 89999-1234').ok, false);
});

test('fixo começando fora de 2-5 é recusado', () => {
  assert.equal(validarTelefone('(87) 9771-1234').ok, false);
});

test('número com todos os dígitos iguais é recusado', () => {
  assert.equal(validarTelefone('(87) 99999-9999').ok, false);
});

test('telefone vazio ou com letras é recusado', () => {
  assert.equal(validarTelefone('').ok, false);
  assert.equal(validarTelefone('abcdefghij').ok, false);
});

// --- Máscara ---

test('máscara progressiva do celular', () => {
  assert.equal(mascaraTelefone(''), '');
  assert.equal(mascaraTelefone('8'), '(8');
  assert.equal(mascaraTelefone('87'), '(87');
  assert.equal(mascaraTelefone('879'), '(87) 9');
  assert.equal(mascaraTelefone('8799999'), '(87) 99999');
  assert.equal(mascaraTelefone('87999991234'), '(87) 99999-1234');
});

test('máscara do fixo e corte do excesso', () => {
  assert.equal(mascaraTelefone('8737711234'), '(87) 3771-1234');
  assert.equal(mascaraTelefone('879999912349999'), '(87) 99999-1234');
  assert.equal(mascaraTelefone('+55 (87) 99999-1234'), '(87) 99999-1234');
});

// --- Nome, assunto e mensagem ---

test('nome nos limites', () => {
  assert.equal(validarNome('A').ok, false);
  assert.equal(validarNome('  Ana   Maria ').valor, 'Ana Maria');
  assert.equal(validarNome('x'.repeat(80)).ok, true);
  assert.equal(validarNome('x'.repeat(81)).ok, false);
  assert.equal(validarNome('   ').ok, false);
});

test('mensagem nos limites', () => {
  assert.equal(validarMensagem('curta').ok, false);
  assert.equal(validarMensagem('1234567890').ok, true);
  assert.equal(validarMensagem('x'.repeat(1000)).ok, true);
  assert.equal(validarMensagem('x'.repeat(1001)).ok, false);
});

test('assunto precisa estar na lista', () => {
  assert.equal(validarAssunto('Encomenda de bolo').ok, true);
  assert.equal(validarAssunto('').ok, false);
  assert.equal(validarAssunto('Qualquer coisa').ok, false);
});

test('formulário válido devolve dados limpos', () => {
  const r = validarFormulario(VALIDO);
  assert.equal(r.ok, true);
  assert.equal(r.dados.telefone, '87999991234');
  assert.deepEqual(r.erros, {});
});

test('formulário inválido aponta cada campo em português', () => {
  const r = validarFormulario({ nome: '', telefone: '123', assunto: '', mensagem: 'oi' });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.erros).sort(), ['assunto', 'mensagem', 'nome', 'telefone']);
  for (const erro of Object.values(r.erros)) assert.match(erro, /[a-záéíóúç]/i);
});

// --- Links ---

test('link do WhatsApp codifica acentos, espaços e quebras de linha', () => {
  const link = montarLinkWhatsApp(NUMERO_WHATSAPP, 'Olá!\nQuero pão & bolo?');
  assert.ok(link.startsWith(`https://wa.me/${NUMERO_WHATSAPP}?text=`));
  assert.ok(!link.includes(' '));
  assert.ok(!link.includes('\n'));
  assert.equal(
    decodeURIComponent(link.split('?text=')[1]),
    'Olá!\nQuero pão & bolo?',
  );
});

test('mensagem montada traz nome, assunto, telefone mascarado e texto', () => {
  const texto = montarMensagem({
    nome: 'Maria Silva',
    telefone: '87999991234',
    assunto: 'Encomenda de bolo',
    mensagem: 'Quero um bolo para sábado.',
  });
  assert.match(texto, /Maria Silva/);
  assert.match(texto, /\(87\) 99999-1234/);
  assert.match(texto, /Encomenda de bolo/);
  assert.match(texto, /Quero um bolo para sábado\./);
});

test('link de e-mail codifica assunto e corpo', () => {
  const link = montarLinkEmail('contato@exemplo.com', 'Orçamento — pelo site', 'Linha 1\nLinha 2');
  assert.ok(link.startsWith('mailto:contato@exemplo.com?subject='));
  assert.ok(!link.includes(' '));
  assert.ok(link.includes(encodeURIComponent('Linha 1\nLinha 2')));
});

// --- Horário de funcionamento ---
// 25/12/2026 é sexta; 26/12 sábado; 27/12 domingo; 28/12 segunda.

test('aberto no meio do expediente de sexta', () => {
  const r = verificarHorario(HORARIOS, new Date(2026, 11, 25, 10, 0));
  assert.equal(r.aberto, true);
  assert.match(r.mensagem, /Aberto agora · fecha às 19:00/);
});

test('fronteiras: abre às 06:00, fecha às 19:00', () => {
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 25, 5, 59)), false);
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 25, 6, 0)), true);
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 25, 18, 59)), true);
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 25, 19, 0)), false);
});

test('antes de abrir, avisa que abre hoje', () => {
  const r = verificarHorario(HORARIOS, new Date(2026, 11, 25, 5, 0));
  assert.match(r.mensagem, /abre hoje às 06:00/);
});

test('sábado fecha às 13:00 e domingo é fechado', () => {
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 26, 12, 59)), true);
  assert.equal(estaAberto(HORARIOS, new Date(2026, 11, 26, 13, 0)), false);
  const domingo = verificarHorario(HORARIOS, new Date(2026, 11, 27, 10, 0));
  assert.equal(domingo.aberto, false);
  assert.match(domingo.mensagem, /abre amanhã às 06:00/);
});

test('depois de fechar no sábado, próximo é segunda', () => {
  const r = verificarHorario(HORARIOS, new Date(2026, 11, 26, 15, 0));
  assert.equal(r.aberto, false);
  assert.match(r.mensagem, /abre segunda às 06:00/);
});

test('horário quebrado (almoço) funciona', () => {
  const quebrado = HORARIOS.map(() => [['08:00', '12:00'], ['14:00', '18:00']]);
  assert.equal(estaAberto(quebrado, new Date(2026, 11, 25, 11, 59)), true);
  assert.equal(estaAberto(quebrado, new Date(2026, 11, 25, 12, 0)), false);
  const almoco = verificarHorario(quebrado, new Date(2026, 11, 25, 13, 0));
  assert.match(almoco.mensagem, /abre hoje às 14:00/);
  assert.equal(estaAberto(quebrado, new Date(2026, 11, 25, 14, 0)), true);
});

// --- Cópia dos envios ---

test('salvar e listar envios faz a ida e volta', () => {
  const storage = storageFalso();
  salvarEnvio(storage, { nome: 'Maria', mensagem: 'Olá, pão!', enviadoEm: '2026-12-25T10:00:00.000Z' });
  const lista = listarEnvios(storage);
  assert.equal(lista.length, 1);
  assert.equal(lista[0].nome, 'Maria');
});

test('lista de envios respeita o limite, descartando os mais antigos', () => {
  const storage = storageFalso();
  for (let i = 1; i <= 25; i++) {
    salvarEnvio(storage, { nome: `Pessoa ${i}`, mensagem: 'msg', enviadoEm: '2026-12-25T10:00:00.000Z' });
  }
  const lista = listarEnvios(storage);
  assert.equal(lista.length, 20);
  assert.equal(lista[0].nome, 'Pessoa 6');
  assert.equal(lista[19].nome, 'Pessoa 25');
});

test('storage corrompido ou de formato errado lista vazio sem quebrar', () => {
  assert.deepEqual(listarEnvios(storageFalso({ [CHAVE_ENVIOS]: '{lixo' })), []);
  assert.deepEqual(listarEnvios(storageFalso({ [CHAVE_ENVIOS]: '{"a":1}' })), []);
  assert.deepEqual(listarEnvios(storageFalso({ [CHAVE_ENVIOS]: '[1,"x",null]' })), []);
  assert.deepEqual(listarEnvios(null), []);
});

test('storage que lança erro não quebra salvar nem limpar', () => {
  const quebrado = {
    getItem() { throw new Error('bloqueado'); },
    setItem() { throw new Error('cheio'); },
    removeItem() { throw new Error('bloqueado'); },
  };
  assert.equal(salvarEnvio(quebrado, { nome: 'A', mensagem: 'm', enviadoEm: 'x' }).ok, false);
  limparEnvios(quebrado); // não pode lançar
});

test('limpar envios apaga a chave', () => {
  const storage = storageFalso();
  salvarEnvio(storage, { nome: 'Maria', mensagem: 'oi', enviadoEm: '2026-12-25T10:00:00.000Z' });
  limparEnvios(storage);
  assert.deepEqual(listarEnvios(storage), []);
});

// --- Fluxo de envio ---

test('envio válido monta links e salva cópia', () => {
  const storage = storageFalso();
  const r = processarEnvio(VALIDO, { storage, agora: new Date(2026, 11, 25, 10, 0) });
  assert.equal(r.ok, true);
  assert.ok(r.linkWhatsApp.startsWith(`https://wa.me/${NUMERO_WHATSAPP}?text=`));
  assert.ok(r.linkEmail.startsWith('mailto:'));
  assert.equal(r.copiadoNesteNavegador, true);
  assert.equal(listarEnvios(storage).length, 1);
  assert.equal(listarEnvios(storage)[0].nome, 'Maria Silva');
});

test('envio inválido não salva nada', () => {
  const storage = storageFalso();
  const r = processarEnvio({ ...VALIDO, telefone: '123' }, { storage });
  assert.equal(r.ok, false);
  assert.ok(r.erros.telefone);
  assert.deepEqual(listarEnvios(storage), []);
});

test('honeypot preenchido descarta o envio sem salvar', () => {
  const storage = storageFalso();
  const r = processarEnvio({ ...VALIDO, site: 'http://spam.example' }, { storage });
  assert.equal(r.ok, false);
  assert.equal(r.spam, true);
  assert.deepEqual(listarEnvios(storage), []);
});

test('envio com HTML no nome vai como texto codificado no link', () => {
  const storage = storageFalso();
  const r = processarEnvio(
    { ...VALIDO, nome: '<script>alert(1)</script>' },
    { storage },
  );
  assert.equal(r.ok, true);
  assert.ok(!r.linkWhatsApp.includes('<script>'));
  assert.ok(r.linkWhatsApp.includes(encodeURIComponent('<script>')));
});

// Homologação 31/12/2026: DDD dentro da faixa 11-99 mas inexistente.
test('DDD inexistente (20, 23, 30, 52, 72, 90) é recusado', () => {
  for (const ddd of ['20', '23', '30', '52', '72', '90']) {
    const r = validarTelefone(`(${ddd}) 99999-1234`);
    assert.equal(r.ok, false, `DDD ${ddd} deveria ser recusado`);
  }
  // E os extremos reais continuam aceitos.
  assert.equal(validarTelefone('(11) 99999-1234').ok, true);
  assert.equal(validarTelefone('(99) 99999-1234').ok, true);
  assert.equal(validarTelefone('(87) 99999-1234').ok, true);
});
