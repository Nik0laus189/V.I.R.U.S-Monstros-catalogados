// Definição do sistema: tudo que é específico de Ordem Paranormal mora aqui.
// Para suportar outro sistema, crie um arquivo com o mesmo formato e registre em ./index.js.

const ordemParanormal = {
  id: 'ordem-paranormal',
  nome: 'Ordem Paranormal RPG',

  atributos: [
    { id: 'AGI', nome: 'Agilidade' },
    { id: 'FOR', nome: 'Força' },
    { id: 'INT', nome: 'Intelecto' },
    { id: 'PRE', nome: 'Presença' },
    { id: 'VIG', nome: 'Vigor' },
  ],

  // Quantos d20 um atributo rola e como o resultado é escolhido.
  dadosDoAtributo: (valor) =>
    valor > 0 ? { qtd: valor, manter: 'maior' } : { qtd: 2 - Math.min(0, valor), manter: 'menor' },

  treinamentos: [
    { nome: 'Destreinado', bonus: 0 },
    { nome: 'Treinado', bonus: 5 },
    { nome: 'Veterano', bonus: 10 },
    { nome: 'Expert', bonus: 15 },
  ],

  elementos: [
    { id: 'Sangue', cor: '#ff3b3b' },
    { id: 'Morte', cor: '#a9b8ad' },
    { id: 'Conhecimento', cor: '#ffb000' },
    { id: 'Energia', cor: '#c08bff' },
    { id: 'Medo', cor: '#f2fff4' },
  ],

  // Só para fichas do tipo Agente.
  recursosAgente: [
    { id: 'san', nome: 'Sanidade', cor: '#5cc8ff', padrao: 20 },
    { id: 'pe', nome: 'Esforço (PE)', cor: '#ffb000', padrao: 10 },
  ],
  classes: ['Combatente', 'Especialista', 'Ocultista', 'Sobrevivente', 'Mundano'],

  // ----- Wiki -----
  statusNpc: ['Vivo', 'Desaparecido', 'Corrompido', 'Morto'],
  atitudes: ['Prestativo', 'Amistoso', 'Indiferente', 'Desconfiado', 'Hostil'],
  tiposLocal: ['Residência', 'Comércio', 'Hotel', 'Igreja', 'Escola', 'Hospital', 'Fazenda', 'Galpão', 'Subterrâneo', 'Zona rural', 'Covil', 'Base da Ordem'],
  statusLocal: ['Ativo', 'Abandonado', 'Interditado', 'Em observação', 'Destruído', 'Desaparecido'],
  niveisRisco: [
    { nome: 'Seguro', cor: '#4ade80' },
    { nome: 'Observação', cor: '#39ff14' },
    { nome: 'Instável', cor: '#ffb000' },
    { nome: 'Perigoso', cor: '#ff7a2e' },
    { nome: 'Crítico', cor: '#ff3b3b' },
  ],
  membrana: ['Íntegra', 'Oscilando', 'Enfraquecida', 'Rompida'],
  tiposEvidencia: ['Fita VHS', 'Documento', 'Foto', 'Áudio', 'Artefato', 'Item amaldiçoado', 'Testemunho'],
  sigilos: [
    { nome: 'Público', cor: '#4ade80' },
    { nome: 'Restrito', cor: '#39ff14' },
    { nome: 'Confidencial', cor: '#ffb000' },
    { nome: 'Ultrassecreto', cor: '#ff3b3b' },
  ],
  statusEvidencia: ['Não encontrada', 'Com os agentes', 'Em análise', 'Analisada', 'Perdida'],
  tiposEvento: ['Passado', 'Evento', 'Sessão', 'Prazo'],

  classificacoes: ['Entidade', 'Aberração', 'Criatura', 'Relíquia', 'Cultista', 'Humano', 'Facção/Organização', 'Animal'],
  tamanhos: ['Pequeno', 'Médio', 'Grande', 'Enorme', 'Colossal'],
  alcances: ['Pessoal', 'Toque', 'Adjacente', 'Curto (9m)', 'Médio (18m)', 'Longo (36m)', 'Extremo (90m)'],
  tiposDeAcao: ['Padrão', 'Movimento', 'Completa', 'Livre', 'Reação'],

  // Faixas apenas visuais; ajuste os limites à realidade da sua mesa.
  faixasVD: [
    { ate: 20, nome: 'Baixa', cor: '#4ade80' },
    { ate: 60, nome: 'Moderada', cor: '#39ff14' },
    { ate: 140, nome: 'Alta', cor: '#ffb000' },
    { ate: 260, nome: 'Extrema', cor: '#ff7a2e' },
    { ate: Infinity, nome: 'Calamidade', cor: '#ff3b3b' },
  ],

  tiposDeDano: [
    'Balístico', 'Corte', 'Impacto', 'Perfuração',
    'Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo',
    'Mental', 'Fogo', 'Frio', 'Químico', 'Eletricidade',
  ],
  multiplicadorVulnerabilidade: 2,

  pericias: {
    Acrobacia: 'AGI', Adestramento: 'PRE', Artes: 'PRE', Atletismo: 'FOR', Atualidades: 'INT',
    Ciências: 'INT', Crime: 'AGI', Diplomacia: 'PRE', Enganação: 'PRE', Fortitude: 'VIG',
    Furtividade: 'AGI', Iniciativa: 'AGI', Intimidação: 'PRE', Intuição: 'PRE', Investigação: 'INT',
    Luta: 'FOR', Medicina: 'INT', Ocultismo: 'INT', Percepção: 'PRE', Pilotagem: 'AGI',
    Pontaria: 'AGI', Profissão: 'INT', Reflexos: 'AGI', Religião: 'PRE', Sobrevivência: 'INT',
    Tática: 'INT', Tecnologia: 'INT', Vontade: 'PRE',
  },

  // `defesa`: penalidade aplicada sozinha. Presets iguais não acumulam: vale a pior.
  condicoes: [
    { nome: 'Abalado', efeito: '−O em testes. De novo: apavorado.' },
    { nome: 'Agarrado', defesa: -5, efeito: 'Desprevenido e imóvel, −O em ataques, só armas leves.' },
    { nome: 'Alquebrado', efeito: 'Custo em PE de habilidades e rituais aumenta em +1.' },
    { nome: 'Apavorado', efeito: '−OO em perícias e deve fugir da fonte do medo.' },
    { nome: 'Atordoado', defesa: -5, efeito: 'Desprevenido e não pode agir.' },
    { nome: 'Caído', efeito: '−OO em ataques corpo a corpo, deslocamento 1,5m. Defesa −5 contra corpo a corpo, +5 à distância.' },
    { nome: 'Cego', defesa: -5, efeito: 'Desprevenido e lento, −OO em perícias de AGI e FOR, não observa.' },
    { nome: 'Confuso', efeito: 'Comportamento aleatório no início do turno.' },
    { nome: 'Debilitado', efeito: '−OO em testes de AGI, FOR e VIG.' },
    { nome: 'Desprevenido', defesa: -5, efeito: '−5 na Defesa e −O em Reflexos.' },
    { nome: 'Em Chamas', efeito: '1d6 de fogo no início do turno. Ação padrão apaga.' },
    { nome: 'Enjoado', efeito: 'Só uma ação padrão ou de movimento por rodada.' },
    { nome: 'Enredado', defesa: -2, efeito: 'Lento, vulnerável e −O em ataques.' },
    { nome: 'Envenenado', efeito: 'Efeito varia conforme o veneno.' },
    { nome: 'Esmorecido', efeito: '−OO em testes de INT e PRE.' },
    { nome: 'Exausto', defesa: -2, efeito: 'Debilitado, lento e vulnerável.' },
    { nome: 'Fascinado', efeito: '−OO em Percepção e não age, exceto observar.' },
    { nome: 'Fatigado', defesa: -2, efeito: 'Fraco e vulnerável.' },
    { nome: 'Fraco', efeito: '−O em testes de AGI, FOR e VIG.' },
    { nome: 'Frustrado', efeito: '−O em testes de INT e PRE.' },
    { nome: 'Imóvel', efeito: 'Deslocamento 0.' },
    { nome: 'Inconsciente', defesa: -10, efeito: 'Indefeso e não pode agir.' },
    { nome: 'Indefeso', defesa: -10, efeito: '−10 na Defesa, falha em Reflexos, sujeito a golpe de misericórdia.' },
    { nome: 'Lento', efeito: 'Deslocamento pela metade, não corre nem investe.' },
    { nome: 'Ofuscado', efeito: '−O em ataques e em Percepção.' },
    { nome: 'Paralisado', defesa: -10, efeito: 'Imóvel e indefeso, só ações mentais.' },
    { nome: 'Pasmo', efeito: 'Não pode agir.' },
    { nome: 'Sangrando', efeito: 'Teste de VIG no início do turno; falha causa 1d6 de dano.' },
    { nome: 'Surdo', efeito: '−OO em Iniciativa, não ouve.' },
    { nome: 'Surpreendido', defesa: -5, efeito: 'Desprevenido e não pode agir.' },
    { nome: 'Vulnerável', defesa: -2, efeito: '−2 na Defesa.' },
  ],
};

export default ordemParanormal;
