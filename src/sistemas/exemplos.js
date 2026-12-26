import { normalizarDados } from '../lib/wiki.js';

const svg = (corpo) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${corpo}</svg>`)}`;

// Corredor de hotel com uma figura alta demais para a porta.
const RETRATO_HOSPEDE = svg(`
  <defs><radialGradient id="l" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#e8e8e8"/><stop offset=".5" stop-color="#8a8a8a"/><stop offset="1" stop-color="#1c1c1c"/></radialGradient></defs>
  <rect width="400" height="400" fill="#222"/>
  <path d="M0 0L130 70V330L0 400Z" fill="#3a3a3a"/><path d="M400 0L270 70V330L400 400Z" fill="#303030"/>
  <path d="M0 0H400L270 70H130Z" fill="#191919"/><path d="M0 400H400L270 330H130Z" fill="#4a4a4a"/>
  <path d="M130 330H270L330 400H70Z" fill="#6b6b6b" opacity=".6"/>
  <path d="M30 60L85 90V345L30 372Z" fill="#1d1d1d" stroke="#666" stroke-width="3"/><path d="M370 60L315 90V345L370 372Z" fill="#1d1d1d" stroke="#555" stroke-width="3"/>
  <circle cx="76" cy="225" r="4" fill="#ccc"/><circle cx="324" cy="225" r="4" fill="#aaa"/>
  <rect x="130" y="70" width="140" height="260" fill="url(#l)"/>
  <path d="M200 84c-22 0-32 18-30 40 1 18 10 30 18 35-30 6-44 26-46 62l-10 104 16 4 16-84 4 85h64l4-85 16 84 16-4-10-104c-2-36-16-56-46-62 8-5 17-17 18-35 2-22-8-40-30-40Z" fill="#070707"/>
  <path d="M132 325l-8 34M138 328l-3 38M146 329l2 36M268 325l8 34M262 328l3 38M254 329l-2 36" stroke="#070707" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="200" cy="120" rx="21" ry="28" fill="#dcdcdc"/>
  <path d="M182 104l34 30M186 134l30-34M181 118h38M190 98l18 46M212 97l-20 48" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>
  <text x="200" y="60" text-anchor="middle" font-family="monospace" font-weight="700" font-size="24" fill="#bbb">307</text>`);

// Homem de chapéu segurando uma pasta sob a luz de um poste.
const RETRATO_COBRADOR = svg(`
  <defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c2c"/><stop offset="1" stop-color="#777"/></linearGradient></defs>
  <rect width="400" height="400" fill="url(#n)"/>
  <path d="M290 40L170 400H400V330Z" fill="#ddd" opacity=".28"/><path d="M296 0h8v400h-8z" fill="#111"/><path d="M262 26h50v14h-50z" fill="#111"/><ellipse cx="282" cy="44" rx="18" ry="6" fill="#fff"/>
  <path d="M0 250h70v-60h40v50h50v160H0Z" fill="#1a1a1a"/><path d="M20 275h14v18H20zM50 275h14v18H50zM84 215h12v16H84z" fill="#999"/>
  <path d="M60 400c4-90 26-128 88-142l22-16h44l22 16c62 14 84 52 88 142Z" fill="#0d0d0d"/>
  <path d="M170 246l24 60 22-60-22 14Z" fill="#d8d8d8"/><path d="M190 262h10l5 60-11 16-10-16Z" fill="#222"/>
  <path d="M154 158c0 58 16 92 40 92s40-34 40-92Z" fill="#b8b8b8"/><path d="M154 158h80v34c-26 10-54 10-80 0Z" fill="#111" opacity=".88"/>
  <path d="M182 226h26" stroke="#333" stroke-width="4"/>
  <path d="M104 160c30-16 150-16 180 0-30 16-150 16-180 0Z" fill="#070707"/><path d="M146 156c0-54 10-70 48-64 38-6 48 10 48 64Z" fill="#070707"/><path d="M146 138h96v12h-96z" fill="#555"/>
  <path d="M96 340h110v60H96z" fill="#3b3b3b" stroke="#aaa" stroke-width="3"/><path d="M130 340v-14h42v14" fill="none" stroke="#aaa" stroke-width="5"/><path d="M140 362h22v14h-22z" fill="#ccc"/>`);

const hospede = {
  id: 'exemplo-hospede',
  nome: 'O Hóspede do 307',
  codigo: 'HTQ-307',
  classificacao: 'Entidade',
  retrato: RETRATO_HOSPEDE,
  vd: 120,
  elemento: 'Conhecimento',
  elementoSecundario: 'Medo',
  subtipo: 'Vinculada a um lugar',
  tamanho: 'Grande',
  deslocamento: '12m / 8 quadrados, escalada 9m',
  sentidos: 'Percepção às cegas, sente quem escreveu o próprio nome no hotel',
  enigma: {
    existe: true,
    texto: 'O nome dele foi riscado do livro de registros do hotel. Alguém precisa descobrir o nome verdadeiro, escrevê-lo na linha do quarto 307 e lê-lo em voz alta na presença da criatura.',
    resolvido: false,
    imuneEnquantoAtivo: false,
    aoResolver: { aplicar: true, zerarRD: true, removerImunidades: true, vulneravelA: ['Energia'], defesa: -5, pvPerdidos: 30 },
  },
  fases: [
    { id: 'hospede-f1', nome: 'Fase 1: Forma contida', descricao: 'Parece um homem alto parado na porta. Só ataca quem fala com ele ou tenta sair do andar.', pvMax: 180, pvAtual: 180, defesaBonus: 0 },
    { id: 'hospede-f2', nome: 'Fase 2: Despertar', descricao: 'O rosto riscado se abre. As portas do corredor passam a dar todas no mesmo quarto.', pvMax: 120, pvAtual: 120, defesaBonus: 3 },
  ],
  defesa: 27,
  presenca: { existe: true, dt: 22, dano: '4d6 Mental', nexImune: 55, descricao: 'Todos ouvem alguém ditando seus nomes completos do outro lado da parede.' },
  atributos: { AGI: 3, FOR: 3, INT: 2, PRE: 4, VIG: 3 },
  acoes: [
    { id: 'h-a1', nome: 'Dedos de chave', tipo: 'Padrão', repeticoes: 2, teste: '3d20+15', dano: '2d8+10 Corte + 1d8 Conhecimento', critico: '19/x2', alcance: 'Adjacente', efeito: 'Alcance de 3m por causa dos braços longos.', fase: '' },
    { id: 'h-a2', nome: 'Riscar o nome', tipo: 'Completa', repeticoes: 1, teste: '', dano: '6d6 Mental', critico: '', alcance: 'Curto (9m)', efeito: 'Vontade DT 22 reduz à metade. Quem falha não consegue dizer o próprio nome e fica frustrado até o fim da cena.', fase: '' },
    { id: 'h-a3', nome: 'Porta fechada', tipo: 'Reação', repeticoes: 1, teste: '', dano: '', critico: '', alcance: 'Médio (18m)', efeito: 'Uma vez por rodada, quando alguém tenta sair do andar, a porta se tranca. Força ou Crime DT 25 para abrir.', fase: '' },
    { id: 'h-a4', nome: 'Página arrancada', tipo: 'Padrão', repeticoes: 1, teste: '4d20+18', dano: '6d8+12 Conhecimento', critico: '18/x3', alcance: 'Curto (9m)', efeito: 'Em um acerto, o alvo fica atordoado por 1 rodada (Vontade DT 24 evita).', fase: 'hospede-f2' },
  ],
  resistencias: {
    'Balístico': { rd: 10 }, Corte: { rd: 10 }, Impacto: { rd: 10 }, 'Perfuração': { rd: 10 },
    Conhecimento: { rd: 20 }, Medo: { estado: 'imune' }, Mental: { estado: 'imune' }, Energia: { rd: 0, estado: 'vulneravel' },
  },
  imunidadesExtras: 'Condições de medo, fascinado, surpreendido',
  pericias: [
    { id: 'h-p1', nome: 'Percepção', atributo: 'PRE', bonus: 15 },
    { id: 'h-p2', nome: 'Iniciativa', atributo: 'AGI', bonus: 10 },
    { id: 'h-p3', nome: 'Fortitude', atributo: 'VIG', bonus: 10 },
    { id: 'h-p4', nome: 'Reflexos', atributo: 'AGI', bonus: 10 },
    { id: 'h-p5', nome: 'Vontade', atributo: 'PRE', bonus: 15 },
    { id: 'h-p6', nome: 'Furtividade', atributo: 'AGI', bonus: 10 },
  ],
  habilidades: [
    { id: 'h-h1', categoria: 'Passiva', nome: 'Hóspede permanente', custo: '', dt: '', descricao: 'Enquanto o Enigma de Medo estiver ativo, ao chegar a 0 PV a entidade desaparece e volta ao quarto 307 na noite seguinte com todos os PV.' },
    { id: 'h-h2', categoria: 'Covil', nome: 'Corredor que não acaba', custo: 'Início da rodada', dt: '22', descricao: 'Role 1d6. Com 1 ou 2, cada agente testa Vontade ou reaparece na outra ponta do corredor.' },
    { id: 'h-h3', categoria: 'Reação especial', nome: 'Eu sei quem você é', custo: '1/rodada', dt: '', descricao: 'Ao sofrer dano de alguém cujo nome já foi dito em voz alta na cena, a entidade se move até 6m sem provocar reação.' },
    { id: 'h-h4', categoria: 'Ritual', nome: 'Ditar a sentença', custo: 'Padrão, 1/cena', dt: '24', descricao: 'Escolhe um ser em alcance médio e narra o que ele fará no próximo turno. Vontade evita; se falhar, o alvo cumpre a ação ou sofre 6d6 de dano mental.', fase: 'hospede-f2' },
  ],
  condicoes: [],
  notas: {
    aparencia: 'Na gravação, o rosto sempre aparece riscado, como se alguém tivesse raspado a fita. O áudio repete a data de check-in.',
    comportamento: 'Educado até ser contrariado. Oferece um quarto, pergunta o nome completo e espera a resposta.',
    fraquezas: 'Não atravessa uma porta sem número. Hesita quando alguém o chama por um nome parecido com o verdadeiro.',
    ganchos: 'O livro de registros do hotel Tiro e Queda tem uma página arrancada. Os Almeida estão com ela.',
  },
  emMesa: true,
};

const cobrador = {
  id: 'exemplo-cobrador',
  nome: 'Cobrador da Família Almeida',
  codigo: 'ALM-02',
  classificacao: 'Facção/Organização',
  retrato: RETRATO_COBRADOR,
  vd: 60,
  elemento: 'Sangue',
  elementoSecundario: '',
  subtipo: 'Humano, ocultista',
  tamanho: 'Médio',
  deslocamento: '9m / 6 quadrados',
  sentidos: '',
  fases: [
    { id: 'cobrador-f1', nome: 'Negociação', descricao: 'Mantém distância, usa cobertura e dá uma última chance de assinar os papéis.', pvMax: 85, pvAtual: 85, defesaBonus: 0 },
    { id: 'cobrador-f2', nome: 'Dívida de sangue', descricao: 'Abre a caixa da família e bebe o conteúdo. As feridas param de sangrar.', pvMax: 45, pvAtual: 45, defesaBonus: -2 },
  ],
  defesa: 23,
  atributos: { AGI: 3, FOR: 2, INT: 2, PRE: 2, VIG: 2 },
  acoes: [
    { id: 'c-a1', nome: 'Revólver de família', tipo: 'Padrão', repeticoes: 2, teste: '3d20+10', dano: '2d6+5 Balístico', critico: '19/x3', alcance: 'Curto (9m)', efeito: '', fase: '' },
    { id: 'c-a2', nome: 'Navalha', tipo: 'Padrão', repeticoes: 1, teste: '2d20+10', dano: '1d6+7 Corte', critico: '18/x2', alcance: 'Adjacente', efeito: 'O alvo fica sangrando (Fortitude DT 18 evita).', fase: '' },
    { id: 'c-a3', nome: 'Reposicionar', tipo: 'Movimento', repeticoes: 1, teste: '', dano: '', critico: '', alcance: 'Pessoal', efeito: 'Move 9m e recebe cobertura (+5 na Defesa) se terminar atrás de um objeto.', fase: '' },
    { id: 'c-a4', nome: 'Derrubar a mesa', tipo: 'Reação', repeticoes: 1, teste: '', dano: '', critico: '', alcance: 'Pessoal', efeito: 'Uma vez por cena, ao ser alvo de um ataque à distância, impõe −O no teste.', fase: '' },
    { id: 'c-a5', nome: 'Punho encharcado', tipo: 'Padrão', repeticoes: 2, teste: '2d20+12', dano: '2d8+6 Sangue', critico: 'x2', alcance: 'Adjacente', efeito: 'Recupera 5 PV a cada acerto.', fase: 'cobrador-f2' },
  ],
  resistencias: { 'Balístico': { rd: 5 }, Corte: { rd: 5 }, Sangue: { rd: 10 }, Morte: { estado: 'vulneravel' } },
  pericias: [
    { id: 'c-p1', nome: 'Intimidação', atributo: 'PRE', bonus: 10 },
    { id: 'c-p2', nome: 'Iniciativa', atributo: 'AGI', bonus: 10 },
    { id: 'c-p3', nome: 'Percepção', atributo: 'PRE', bonus: 5 },
    { id: 'c-p4', nome: 'Fortitude', atributo: 'VIG', bonus: 5 },
    { id: 'c-p5', nome: 'Reflexos', atributo: 'AGI', bonus: 10 },
    { id: 'c-p6', nome: 'Vontade', atributo: 'PRE', bonus: 5 },
  ],
  habilidades: [
    { id: 'c-h1', categoria: 'Passiva', nome: 'Em nome da família', custo: '', dt: '', descricao: 'Enquanto houver outro membro da família Almeida em alcance curto, recebe +O em testes de Vontade e não pode ficar apavorado.' },
    { id: 'c-h2', categoria: 'Reação especial', nome: 'Seguro de vida', custo: '1/cena', dt: '18', descricao: 'Ao cair a 0 PV na primeira fase, quem estiver adjacente testa Reflexos ou sofre 3d6 de dano de Sangue.' },
    { id: 'c-h3', categoria: 'Ritual', nome: 'Lacre da caixa', custo: 'Padrão, 3 PE', dt: '18', descricao: 'Um alvo em alcance curto que já tocou em um documento da família fica enredado por 1 rodada. Vontade evita.' },
  ],
  notas: {
    aparencia: 'Terno antigo bem passado, chapéu que esconde os olhos nas filmagens. Carrega uma pasta com o símbolo da caixa.',
    comportamento: 'Fala baixo, cita prazos, nunca ameaça diretamente. Foge se perder a pasta.',
    fraquezas: 'Obedece ao texto dos contratos ao pé da letra. Uma cláusula lida em voz alta o faz parar por uma rodada.',
    ganchos: 'Veio exigir a entrega do hotel Tiro e Queda. A intimação que ele traz foi datada décadas antes de o hotel existir.',
  },
  emMesa: true,
};

// Fachada do hotel à noite, com uma única janela acesa.
const janelas = [0, 1, 2, 3].flatMap((l) => [0, 1, 2, 3, 4].map((c) => `<rect x="${102 + c * 42}" y="${112 + l * 50}" width="24" height="32" fill="${l === 1 && c === 3 ? '#f5f5f5' : '#161616'}" stroke="#666" stroke-width="2"/>`)).join('');
const IMAGEM_HOTEL = svg(`
  <defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1b1b"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient></defs>
  <rect width="400" height="400" fill="url(#c)"/><circle cx="330" cy="62" r="24" fill="#cfcfcf"/>
  <path d="M0 330l60-60 30 30V400H0ZM400 330l-60-50-30 30v90h90Z" fill="#121212"/>
  <path d="M84 92h232v280H84z" fill="#383838"/><path d="M76 80h248v14H76z" fill="#555"/>${janelas}
  <path d="M132 40h136v36H132z" fill="#111" stroke="#ddd" stroke-width="3"/><text x="200" y="66" text-anchor="middle" font-family="monospace" font-weight="700" font-size="24" fill="#eee">HOTEL</text>
  <path d="M170 318h60v54h-60z" fill="#0b0b0b" stroke="#888" stroke-width="3"/><path d="M156 310h88v9h-88z" fill="#888"/>
  <path d="M0 372h400v28H0z" fill="#0d0d0d"/><path d="M170 372h60l40 28H130Z" fill="#999" opacity=".35"/>`);

const IMAGEM_FITA = svg(`
  <rect width="400" height="400" fill="#2a2a2a"/><path d="M0 270h400v130H0z" fill="#444"/>
  <rect x="50" y="112" width="300" height="180" rx="8" fill="#0c0c0c" stroke="#777" stroke-width="4"/>
  <rect x="82" y="134" width="236" height="56" fill="#ddd"/><path d="M96 154h150M96 172h96" stroke="#333" stroke-width="5"/><text x="304" y="178" text-anchor="end" font-family="monospace" font-size="30" font-weight="700" fill="#111">3</text>
  <rect x="104" y="206" width="192" height="62" rx="6" fill="#222" stroke="#888" stroke-width="3"/>
  <g fill="#0c0c0c" stroke="#ccc" stroke-width="5"><circle cx="146" cy="237" r="21"/><circle cx="254" cy="237" r="21"/></g><path d="M167 222h66v30h-66z" fill="#555"/>`);

// Recepcionista atrás do balcão, com o quadro de chaves ao fundo.
const chaves = [0, 1, 2].flatMap((l) => [0, 1, 2, 3, 4, 5, 6].map((c) => `<path d="M${50 + c * 50} ${46 + l * 62}v24m-7 0h14v14h-14z" fill="none" stroke="${l === 1 && c === 5 ? '#fff' : '#777'}" stroke-width="4"/>`)).join('');
const RETRATO_ZELIA = svg(`
  <rect width="400" height="400" fill="#2b2b2b"/><path d="M20 20h360v200H20z" fill="#3c3c3c" stroke="#666" stroke-width="4"/>${chaves}
  <path d="M82 400c0-96 30-126 84-138h68c54 12 84 42 84 138Z" fill="#141414"/><path d="M168 256l32 46 32-46v-22h-64Z" fill="#bcbcbc"/><path d="M150 262l50 62 50-62 14 8-64 84-64-84Z" fill="#ddd"/>
  <path d="M132 176c-8-76 24-108 68-108s76 32 68 108c-2 30-10 48-22 58H154c-12-10-20-28-22-58Z" fill="#0c0c0c"/>
  <path d="M154 150c0 60 18 96 46 96s46-36 46-96c-20 4-34-8-42-22-10 14-28 24-50 22Z" fill="#c9c9c9"/>
  <g fill="none" stroke="#111" stroke-width="5"><circle cx="180" cy="176" r="15"/><circle cx="221" cy="176" r="15"/><path d="M195 176h11M186 222h28"/></g><circle cx="180" cy="176" r="3"/><circle cx="221" cy="176" r="3"/>
  <path d="M0 340h400v60H0z" fill="#5a5a5a"/><path d="M0 340h400v7H0z" fill="#aaa"/><path d="M296 340c0-26 48-26 48 0Z" fill="#ddd"/><circle cx="320" cy="317" r="5" fill="#fff"/>`);

const zelia = {
  id: 'exemplo-zelia', tipo: 'npc_aliado', modoRapido: true, fixado: false,
  retrato: RETRATO_ZELIA,
  nome: 'Zélia Prates', codigo: 'HTQ-R1', classificacao: 'Humana',
  npc: {
    papel: 'Recepcionista do turno da noite', afiliacao: 'Hotel Tiro e Queda', status: 'Vivo', atitude: 'Desconfiado',
    motivacao: 'Quer proteger os hóspedes sem admitir que sabe o que há no terceiro andar.',
    segredo: 'Foi ela quem riscou o nome no livro de registros, a pedido dos Almeida.',
    falas: '"O 307 está em reforma. Está em reforma desde que eu entrei aqui."',
  },
  notas: { aparencia: 'Nas câmeras, ela olha para o elevador segundos antes de ele abrir.', comportamento: 'Oferece café para ganhar tempo.', fraquezas: '', ganchos: 'Se confiar no grupo, entrega a chave mestra.' },
};

export const criarExemplos = () => normalizarDados({
  fichas: [hospede, cobrador, zelia],
  locais: [{
    id: 'exemplo-hotel', nome: 'Hotel Tiro e Queda', codigo: 'SETOR-04', regiao: 'Beira de estrada, interior', tipo: 'Hotel', status: 'Em observação', risco: 3, membrana: 'Enfraquecida', imagem: IMAGEM_HOTEL, fixado: true,
    descricao: 'Hotel de quatro andares, meio vazio e bem cuidado demais para o movimento que tem. O letreiro nunca apaga. Quem se hospeda dorme bem e acorda sem lembrar do sonho.',
    notasOcultas: 'O corredor do terceiro andar cresce uma porta por hóspede registrado. A chave mestra abre o 307, mas só pelo lado de dentro.',
    relatorios: [{
      id: 'relatorio-1', titulo: 'Primeira vistoria do terceiro andar', sessao: 'Sessão 1', data: '14/06/1996', agentes: 'Equipe de campo',
      anomalias: 'Portas em número ímpar somam 11 na ida e 13 na volta. Queda de temperatura diante do 307.',
      texto: 'A recepção negou acesso ao terceiro andar. A equipe subiu pela escada de serviço e contou as portas duas vezes, com resultados diferentes. Do lado de dentro do 307, alguém ditava nomes.',
      transcricao: '[00:12] Conta de novo.\n[00:31] Treze.\n[00:33] Eram onze.\n[00:58] (voz não identificada) Nome completo, por favor.',
    }],
  }],
  evidencias: [{
    id: 'exemplo-fita', nome: 'Fita 3: corredor do terceiro andar', codigo: 'EV-003', tipo: 'Fita VHS', sigilo: 'Confidencial', status: 'Com os agentes', data: '14/06/1996', imagem: IMAGEM_FITA,
    descricao: 'Fita de segurança sem lacre, etiqueta escrita à mão. Duração de 41 minutos, embora a fita seja de 30.',
    transcricao: '[03:07] A porta do 307 abre sem ninguém tocar.\n[03:09] Um homem alto espera, de frente para a câmera.\n[03:15] Ele diz: "Falta o seu nome no livro."\n[03:16] A imagem congela. O áudio continua.',
    notasOcultas: 'Se alguém assistir até o fim, o próprio nome aparece no livro de registros na manhã seguinte.',
  }],
  eventos: [
    { id: 'evento-hospede', nome: 'Check-in no quarto 307', tipo: 'Passado', data: '03/1971', descricao: 'Um hóspede assina o livro e nunca faz o check-out.', notasOcultas: 'O nome verdadeiro dele está na página arrancada.' },
    { id: 'evento-intimacao', nome: 'Os Almeida exigem o hotel', tipo: 'Evento', data: '10/06/1996', descricao: 'Um homem de terno deixa uma intimação na recepção. O papel é mais velho que o prédio.' },
  ],
  revelacoes: [{
    id: 'exemplo-pergunta', pergunta: 'Qual é o nome verdadeiro do hóspede do 307?', resposta: 'Está na página arrancada do livro, guardada na pasta do cobrador dos Almeida.', resolvida: false,
    pistas: [
      { id: 'pista-1', texto: 'Na fita, a voz soletra as três primeiras letras.', achada: true, evidenciaId: 'exemplo-fita' },
      { id: 'pista-2', texto: 'Zélia se confunde e quase diz o nome ao falar do 307.', achada: false, evidenciaId: '' },
      { id: 'pista-3', texto: 'A marca da caneta ficou na página seguinte do livro de registros.', achada: false, evidenciaId: '' },
    ],
  }],
  relogios: [{ id: 'exemplo-relogio', nome: 'Os Almeida tomam o hotel', segmentos: 6, cheios: 2, consequencia: 'O cobrador volta com reforços e a recepção muda de dono.' }],
  vinculos: [
    { id: 'v1', a: 'ficha:exemplo-hospede', b: 'local:exemplo-hotel', rotulo: 'Vive no quarto 307' },
    { id: 'v2', a: 'ficha:exemplo-zelia', b: 'local:exemplo-hotel', rotulo: 'Trabalha aqui' },
    { id: 'v3', a: 'ficha:exemplo-cobrador', b: 'local:exemplo-hotel', rotulo: 'Quer tomar o lugar' },
    { id: 'v4', a: 'evidencia:exemplo-fita', b: 'ficha:exemplo-hospede', rotulo: 'Aparece na gravação' },
    { id: 'v5', a: 'evidencia:exemplo-fita', b: 'local:exemplo-hotel', rotulo: 'Gravada aqui' },
    { id: 'v6', a: 'ficha:exemplo-zelia', b: 'ficha:exemplo-cobrador', rotulo: 'Tem medo dele' },
    { id: 'v7', a: 'evento:evento-hospede', b: 'ficha:exemplo-hospede', rotulo: '' },
    { id: 'v8', a: 'evento:evento-intimacao', b: 'ficha:exemplo-cobrador', rotulo: '' },
  ],
  mural: {
    'local:exemplo-hotel': { x: 420, y: 190 }, 'ficha:exemplo-hospede': { x: 760, y: 50 }, 'evidencia:exemplo-fita': { x: 790, y: 330 },
    'ficha:exemplo-zelia': { x: 60, y: 60 }, 'ficha:exemplo-cobrador': { x: 80, y: 360 },
  },
  sessao: { numero: 2, titulo: 'O livro de registros', notas: 'Começar com o telefone do quarto tocando às 3h07.\n\nCenas possíveis:\n- Zélia pede ajuda sem dizer por quê\n- O cobrador espera no saguão\n- Mais uma porta no corredor' },
});
