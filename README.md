# Site de negócio local — Padaria Pão Dourado (exemplo)

Site institucional rápido de um negócio local, feito para carregar instantâneo
no celular de quem procura o telefone, o horário e o preço — sem framework,
sem build e sem nenhuma dependência.

> **O negócio é fictício.** "Padaria Pão Dourado", endereço, preços,
> depoimentos e telefone são de exemplo, criados para este projeto de
> portfólio. O número de WhatsApp no código (`5587999990000`) é um número de
> exemplo para ser trocado — não é o número de ninguém.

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

A suíte (`testes/contato.test.js`, com `node:test`) cobre a lógica pura:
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
- Performance foi medida por tamanho de arquivo e requisições locais; **não
  foi rodado Lighthouse** (sem navegador headless no ambiente de
  desenvolvimento) e o visual **não foi conferido em navegador real** — a
  lógica e o formulário foram exercitados por testes automatizados e por um
  DOM simulado.
- A validação de telefone confere formato (DDD, 9 dígitos do celular, início
  do fixo), não se o número existe ou tem WhatsApp.
