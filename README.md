# Site de negócio local — Padaria Pão Dourado (exemplo)

[![CI](https://github.com/0lucasf/site-negocio-local/actions/workflows/ci.yml/badge.svg)](https://github.com/0lucasf/site-negocio-local/actions/workflows/ci.yml)

**Demo online:** https://0lucasf.github.io/site-negocio-local/

Site institucional rápido de um negócio local, feito para carregar instantâneo
no celular de quem procura o telefone, o horário e o preço — sem framework,
sem build e sem nenhuma dependência.

> **O negócio é fictício.** "Padaria Pão Dourado", endereço, preços,
> depoimentos e telefone são de exemplo, criados para este projeto de
> portfólio. O número de WhatsApp no código (`5587999990000`) é um número de
> exemplo para ser trocado — não é o número de ninguém.

![Página inicial da Padaria Pão Dourado (negócio fictício)](docs/screenshot.png)

*Captura real da página inicial rodando localmente; negócio e dados são
fictícios.*

## O problema

Pequeno negócio costuma depender só do Instagram: quem busca no Google não
acha horário, endereço nem preço, e o contato fica preso na DM. Um site
institucional simples resolve isso — desde que abra rápido em qualquer
celular e a mensagem chegue onde o dono já atende: no WhatsApp.

## Funcionalidades

- Seções: topo com navegação, chamada principal com botão de WhatsApp,
  sobre, diferenciais, produtos com preços, horários, depoimentos e contato.
- Indicador **"Aberto agora / Fechado agora"** calculado do horário local de
  quem visita (inclusive "abre amanhã às 06:00" no domingo, dia fechado).
- Formulário de contato sem backend: nome, telefone/WhatsApp, assunto e
  mensagem, com validação em português por campo, máscara de telefone ao
  digitar e campo escondido anti-spam (honeypot).
- Ao enviar, o site monta a mensagem e abre o **WhatsApp do visitante** com o
  texto pronto (`wa.me` com texto codificado); também oferece alternativa por
  e-mail (`mailto:`). Uma cópia de cada mensagem montada fica salva neste
  navegador (máximo de 20), visível na própria página, para conferência.
- Acessibilidade: HTML semântico, labels ligados aos campos, foco visível,
  erros anunciados (`aria-live` + `aria-describedby`), contraste alto,
  navegação por teclado e layout responsivo (celular primeiro).

## Tecnologias

HTML, CSS e JavaScript puros (módulos ES). Zero dependências, zero CDN, zero
fontes externas (usa a fonte do sistema), zero imagens raster (ícones em SVG
inline). A página inteira são 4 arquivos locais: `index.html`,
`css/estilo.css`, `js/app.js` e `js/contato.js` — cerca de 32 KB no total, sem
compressão.

## Como rodar

Na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador. (Servir por HTTP é o jeito
certo de testar, porque o JavaScript usa módulos ES.)

## Como rodar os testes

Precisa só do Node (sem instalar nada):

```bash
npm test
```

São 34 testes. A suíte (`testes/contato.test.js`, com `node:test`), também
rodada no CI do GitHub Actions a cada push, cobre a lógica pura:
validação de telefone brasileiro (com/sem máscara, DDD, fixo e celular),
máscara progressiva, limites de nome e mensagem, montagem dos links de
WhatsApp/e-mail com texto codificado, honeypot, aberto/fechado nos horários
de fronteira (inclusive domingo fechado e horário quebrado de almoço) e a
cópia das mensagens salvas (limite e armazenamento corrompido).

## Como adaptar para um negócio real

1. **Nome, textos, produtos e preços**: edite o `index.html`.
2. **WhatsApp e e-mail**: troque as constantes `NUMERO_WHATSAPP` e
   `EMAIL_CONTATO` no topo de `js/contato.js` (número só com dígitos, com
   código do país e DDD). É o único lugar onde o número aparece.
3. **Horários**: ajuste a constante `HORARIOS` em `js/contato.js` (lista por
   dia da semana; lista vazia = fechado; dá para ter horário quebrado) e a
   tabela de horários no `index.html`.
4. **Assuntos do formulário**: constante `ASSUNTOS` em `js/contato.js` e as
   `<option>` do `index.html` (manter os dois iguais).
5. Publique os arquivos em qualquer hospedagem estática (GitHub Pages,
   Netlify, hospedagem comum) — não precisa de servidor de aplicação.

## Arquitetura

- `index.html` — conteúdo e estrutura semântica das seções.
- `css/estilo.css` — visual responsivo, celular primeiro.
- `js/contato.js` — lógica pura testável: validação e máscara de telefone,
  montagem dos links de WhatsApp/e-mail, horários e aberto/fechado, e as
  constantes que um negócio real troca (`NUMERO_WHATSAPP`, `EMAIL_CONTATO`,
  `HORARIOS`, `ASSUNTOS`).
- `js/app.js` — liga a lógica à página: formulário, erros por campo,
  indicador de aberto/fechado e cópias salvas neste navegador.

Não há backend, banco nem variável de ambiente: é site estático, publicado
no GitHub Pages. As únicas "configurações" são as constantes de
`js/contato.js` listadas em *Como adaptar para um negócio real*.

## Roteiro manual de conferência

1. Abra a demo (link no topo): confira o indicador "Aberto agora /
   Fechado agora" contra a tabela de horários.
2. Preencha o formulário com um telefone inválido: o erro aparece no
   campo, em português, sem apagar o que foi digitado.
3. Preencha certo e envie: abre o WhatsApp com a mensagem montada (número
   de exemplo) e a cópia fica salva na seção de mensagens deste navegador.
4. Redimensione para largura de celular: o layout empilha e o botão de
   WhatsApp continua alcançável.

## Decisões

- **Sem backend**: pequeno negócio não quer manter servidor nem banco. O
  formulário monta a mensagem e quem entrega é o WhatsApp/e-mail do próprio
  visitante — a conversa já nasce no canal que o dono usa. O preço dessa
  escolha está nas limitações abaixo.
- **Zero dependências para performance**: nada de framework, fonte externa ou
  imagem pesada. O site abre rápido até em conexão ruim e não quebra quando um
  CDN cai.
- **Lógica pura separada do DOM** (`js/contato.js` × `js/app.js`): validação,
  máscara, links e horário são testáveis com `node:test`, sem navegador.
- **Texto digitado nunca vira HTML**: tudo entra na página via `textContent`;
  o link do WhatsApp é montado só com a constante do número + texto
  codificado com `encodeURIComponent`.

## Limitações honestas

- Negócio, endereço, preços, depoimentos e telefone são **fictícios**; sem
  trocar as constantes, o botão de WhatsApp aponta para um número de exemplo.
- Sem backend, **não há garantia de entrega**: se o visitante não apertar
  "enviar" dentro do WhatsApp, a mensagem não chega. Também não há caixa de
  entrada central — a cópia salva fica **só neste navegador** (limpar os dados
  do navegador apaga; outro aparelho não vê).
- O indicador de aberto/fechado usa o relógio do aparelho do visitante; se o
  relógio estiver errado (ou em outro fuso), o indicador erra junto.
- Performance foi medida por tamanho de arquivo e requisições locais;
  **não foi rodado Lighthouse**. O visual foi conferido em navegador
  headless (a captura acima) e a demo está no GitHub Pages, mas não houve
  teste em aparelho físico.
- A validação de telefone confere formato (DDD, 9 dígitos do celular, início
  do fixo), não se o número existe ou tem WhatsApp.

## Licença e autoria

Projeto de portfólio de Lucas França. Este repositório ainda não tem um
arquivo de licença definido; sem licença, o padrão do GitHub é que todos
os direitos ficam reservados ao autor — ou seja, dá para ler e estudar o
código, mas não reutilizar em outro projeto sem permissão.
