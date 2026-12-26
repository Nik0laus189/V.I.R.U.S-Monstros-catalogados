// Modelo da wiki: tipos de registro, vínculos, busca e normalização. Não depende de React.
import { encaixar, limparId, lista, normalizar, novaAmeaca, novoId } from './modelo.js';
import { combina, trecho, valorDaData } from './texto.js';

export const TIPOS_FICHA = [
  { id: 'ameaca', nome: 'Ameaça / Criatura', curto: 'Ameaça', cor: '#ff3b3b' },
  { id: 'npc_aliado', nome: 'NPC Aliado', curto: 'NPC Aliado', cor: '#4ade80' },
  { id: 'npc_hostil', nome: 'NPC Hostil', curto: 'NPC Hostil', cor: '#ff7a2e' },
  { id: 'faccao', nome: 'Facção / Organização', curto: 'Facção', cor: '#c08bff' },
  { id: 'agente', nome: 'Agente', curto: 'Agente', cor: '#5cc8ff' },
];
export const tipoFicha = (id) => TIPOS_FICHA.find((t) => t.id === id) ?? TIPOS_FICHA[0];

/** Tipos que podem ser ligados entre si. `chave` é a coleção correspondente nos dados. */
export const REGISTROS = {
  ficha: { chave: 'fichas', nome: 'Ficha', cor: '#39ff14' },
  local: { chave: 'locais', nome: 'Local', cor: '#5cc8ff' },
  evidencia: { chave: 'evidencias', nome: 'Evidência', cor: '#ffb000' },
  evento: { chave: 'eventos', nome: 'Evento', cor: '#a9b8ad' },
};

export const paraRef = (tipo, id) => `${tipo}:${id}`;
export function lerRef(ref) {
  const i = String(ref).indexOf(':');
  return { tipo: String(ref).slice(0, i), id: String(ref).slice(i + 1) };
}
export function acharRef(dados, ref) {
  const { tipo, id } = lerRef(ref);
  const meta = REGISTROS[tipo];
  const item = meta && dados[meta.chave].find((x) => x.id === id);
  return item ? { tipo, id, ref, item, nome: item.nome || 'Sem nome', cor: tipo === 'ficha' ? tipoFicha(item.tipo).cor : meta.cor, rotulo: tipo === 'ficha' ? tipoFicha(item.tipo).curto : meta.nome } : null;
}
export const todosRefs = (dados) => Object.entries(REGISTROS).flatMap(([tipo, m]) => dados[m.chave].map((x) => acharRef(dados, paraRef(tipo, x.id))));

/** Vínculos de um registro, vistos dos dois lados. */
export const vinculosDe = (dados, ref) =>
  dados.vinculos.filter((v) => v.a === ref || v.b === ref)
    .map((v) => ({ ...v, outro: acharRef(dados, v.a === ref ? v.b : v.a) })).filter((v) => v.outro);

// ---------- Moldes ----------
export const novoRelatorio = () => ({ id: novoId(), titulo: 'Novo relatório', sessao: '', data: '', agentes: '', anomalias: '', texto: '', transcricao: '' });
export const novoLocal = (p = {}) => ({ id: novoId(), nome: 'Novo local', codigo: '', regiao: '', tipo: '', status: 'Ativo', risco: 0, membrana: '', imagem: '', imagemVhs: true, descricao: '', notasOcultas: '', relatorios: [], fixado: false, ...p });
export const novaEvidencia = (p = {}) => ({ id: novoId(), nome: 'Nova evidência', codigo: '', tipo: 'Documento', sigilo: 'Restrito', status: 'Não encontrada', data: '', imagem: '', imagemVhs: true, descricao: '', transcricao: '', notasOcultas: '', fixado: false, ...p });
export const novoEvento = (p = {}) => ({ id: novoId(), nome: 'Novo evento', tipo: 'Evento', data: '', sessao: '', descricao: '', notasOcultas: '', fixado: false, ...p });
export const novaPista = () => ({ id: novoId(), texto: '', achada: false, evidenciaId: '' });
export const novaRevelacao = () => ({ id: novoId(), pergunta: '', resposta: '', resolvida: false, pistas: [novaPista(), novaPista(), novaPista()] });
export const novoRelogio = () => ({ id: novoId(), nome: '', segmentos: 6, cheios: 0, consequencia: '' });
export const novoVinculo = (a, b, rotulo = '') => ({ id: novoId(), a, b, rotulo });
export const novaFicha = (tipo, nome) => novaAmeaca({ tipo, nome, modoRapido: ['npc_aliado', 'npc_hostil', 'faccao'].includes(tipo), ...(tipo === 'ameaca' ? {} : { classificacao: '' }) });

export const dadosVazios = () => ({
  fichas: [], locais: [], evidencias: [], eventos: [], revelacoes: [], relogios: [], vinculos: [], mural: {},
  sessao: { numero: 1, titulo: '', notas: '' }, combate: { rodada: 1, turno: '' },
});

const imagemSegura = (x) => ({ ...x, imagem: /^(data:image\/|https?:\/\/)/i.test(x.imagem) ? x.imagem : '' });

/** Aceita dados de qualquer versão (a primeira só tinha `ameacas`) e devolve o formato atual. */
export function normalizarDados(bruto) {
  const b = bruto && typeof bruto === 'object' ? bruto : {};
  const vazio = dadosVazios();
  const fichas = lista(b.ameacas ?? b.fichas, novaAmeaca, normalizar);
  const d = {
    ...vazio,
    fichas,
    locais: lista(b.locais, novoLocal).map((l) => imagemSegura({ ...l, risco: Math.min(4, Math.max(0, Math.trunc(l.risco))), relatorios: lista(l.relatorios, novoRelatorio) })),
    evidencias: lista(b.evidencias, novaEvidencia).map(imagemSegura),
    eventos: lista(b.eventos, novoEvento),
    revelacoes: lista(b.revelacoes, novaRevelacao).map((r) => ({ ...r, pistas: lista(r.pistas, novaPista) })),
    relogios: lista(b.relogios, novoRelogio).map((r) => { const s = Math.min(12, Math.max(2, Math.trunc(r.segmentos))); return { ...r, segmentos: s, cheios: Math.min(s, Math.max(0, Math.trunc(r.cheios))) }; }),
    sessao: encaixar(vazio.sessao, b.sessao),
    combate: encaixar(vazio.combate, b.combate ?? { rodada: b.rodada }),
  };
  const limpo = (ref) => { const { tipo, id } = lerRef(ref); return paraRef(tipo, limparId(id)); };
  d.vinculos = lista(b.vinculos, () => novoVinculo('', '')).map((v) => ({ ...v, a: limpo(v.a), b: limpo(v.b) }))
    .filter((v) => v.a !== v.b && acharRef(d, v.a) && acharRef(d, v.b));
  for (const [ref, p] of Object.entries(b.mural && typeof b.mural === 'object' ? b.mural : {})) {
    if (acharRef(d, limpo(ref)) && Number.isFinite(p?.x) && Number.isFinite(p?.y)) d.mural[limpo(ref)] = { x: p.x, y: p.y };
  }
  return d;
}

/** Junta um pacote importado. Registros idênticos são ignorados; ids em conflito são trocados, com os vínculos. */
export function juntar(atual, novo) {
  const troca = {};
  const saida = { ...atual };
  let incluidos = 0;
  const unir = (chave, tipo) => {
    const existentes = new Map(atual[chave].map((x) => [x.id, x]));
    const novos = [];
    for (const x of novo[chave]) {
      const igual = existentes.get(x.id);
      if (igual && JSON.stringify(igual) === JSON.stringify(x)) continue;
      const id = igual ? novoId() : x.id;
      if (tipo) troca[paraRef(tipo, x.id)] = paraRef(tipo, id);
      novos.push({ ...x, id });
    }
    saida[chave] = [...atual[chave], ...novos];
    incluidos += novos.length;
  };
  for (const [tipo, m] of Object.entries(REGISTROS)) unir(m.chave, tipo);
  unir('revelacoes');
  unir('relogios');
  const r = (ref) => troca[ref] ?? ref;
  saida.revelacoes = saida.revelacoes.map((x, i) => (i < atual.revelacoes.length ? x : { ...x, pistas: x.pistas.map((p) => (p.evidenciaId ? { ...p, evidenciaId: lerRef(r(paraRef('evidencia', p.evidenciaId))).id } : p)) }));
  const temPar = (v) => saida.vinculos.some((y) => (y.a === v.a && y.b === v.b) || (y.a === v.b && y.b === v.a));
  for (const v of novo.vinculos) {
    const n = { ...v, id: novoId(), a: r(v.a), b: r(v.b) };
    if (!temPar(n)) saida.vinculos = [...saida.vinculos, n];
  }
  saida.mural = { ...Object.fromEntries(Object.entries(novo.mural).map(([k, p]) => [r(k), p])), ...atual.mural };
  return { dados: saida, incluidos };
}

export function removerRegistro(dados, tipo, id) {
  const ref = paraRef(tipo, id);
  const { chave } = REGISTROS[tipo];
  const { [ref]: _, ...mural } = dados.mural;
  return {
    ...dados, mural,
    [chave]: dados[chave].filter((x) => x.id !== id),
    vinculos: dados.vinculos.filter((v) => v.a !== ref && v.b !== ref),
    revelacoes: tipo !== 'evidencia' ? dados.revelacoes : dados.revelacoes.map((r) => ({ ...r, pistas: r.pistas.map((p) => (p.evidenciaId === id ? { ...p, evidenciaId: '' } : p)) })),
  };
}

// ---------- Busca global ----------
const juntarTexto = (...partes) => partes.flat().filter(Boolean).join(' \n ');

function indice(dados) {
  const linhas = todosRefs(dados).map((r) => {
    const x = r.item;
    const base = { rota: `${r.tipo}-${r.id}`, nome: r.nome, rotulo: r.rotulo, cor: r.cor };
    if (r.tipo === 'ficha') return {
      ...base,
      publico: juntarTexto(x.codigo, x.classificacao, x.elemento, x.elementoSecundario, x.subtipo, x.vd ? `VD ${x.vd}` : '', x.npc.papel, x.npc.afiliacao, x.npc.status, x.npc.atitude, x.npc.falas, x.agente.jogador, x.acoes.flatMap((a) => [a.nome, a.efeito]), x.habilidades.flatMap((h) => [h.nome, h.descricao])),
      secreto: juntarTexto(x.enigma.texto, x.npc.motivacao, x.npc.segredo, Object.values(x.notas)),
    };
    if (r.tipo === 'local') return { ...base, publico: juntarTexto(x.codigo, x.regiao, x.tipo, x.status, x.descricao), secreto: juntarTexto(x.notasOcultas, x.relatorios.flatMap((y) => [y.titulo, y.sessao, y.data, y.agentes, y.anomalias, y.texto, y.transcricao])) };
    return { ...base, publico: juntarTexto(x.codigo, x.tipo, x.sigilo, x.status, x.data, x.sessao, x.descricao, x.transcricao), secreto: x.notasOcultas };
  });
  return [...linhas, ...dados.revelacoes.map((x) => ({ rota: 'pistas', nome: x.pergunta || 'Pergunta do caso', rotulo: 'Pista', cor: '#ffb000', soMestre: true, publico: '', secreto: juntarTexto(x.resposta, x.pistas.map((p) => p.texto)) }))];
}

export function buscar(dados, texto, telaSegura) {
  if (!texto.trim()) return [];
  return indice(dados)
    .filter((l) => !(telaSegura && l.soMestre))
    .map((l) => {
      const corpo = telaSegura ? l.publico : juntarTexto(l.publico, l.secreto);
      if (!combina(`${l.nome} ${l.rotulo} ${corpo}`, texto)) return null;
      return { ...l, peso: combina(l.nome, texto) ? 0 : 1, trecho: combina(l.nome, texto) ? '' : trecho(corpo, texto) };
    })
    .filter(Boolean).sort((a, b) => a.peso - b.peso).slice(0, 40);
}

// ---------- Cronologia ----------
/** Eventos e relatórios de visita em ordem; os sem data ficam no fim, na ordem em que foram criados. */
export function linhaDoTempo(dados) {
  const itens = [
    ...dados.eventos.map((e) => ({ chave: e.id, origem: 'evento', data: e.data, evento: e })),
    ...dados.locais.flatMap((l) => l.relatorios.map((r) => ({ chave: `${l.id}-${r.id}`, origem: 'relatorio', data: r.data, relatorio: r, local: l }))),
  ];
  return itens.map((x, i) => ({ ...x, i, ordem: valorDaData(x.data) ?? Infinity })).sort((a, b) => (a.ordem === b.ordem ? a.i - b.i : a.ordem - b.ordem));
}

/** Pontas soltas que valem uma olhada antes da sessão. */
export function pendencias(dados) {
  const ligado = (tipo, x) => dados.vinculos.some((v) => v.a === paraRef(tipo, x.id) || v.b === paraRef(tipo, x.id));
  const min = (r) => r.pistas.filter((p) => p.texto.trim() || p.evidenciaId).length;
  return [
    ...dados.revelacoes.filter((r) => !r.resolvida && min(r) < 3).map((r) => ({ rota: 'pistas', nome: r.pergunta || 'Pergunta sem texto', motivo: `tem ${min(r)} de 3 pistas` })),
    ...dados.relogios.filter((r) => r.cheios >= r.segmentos).map((r) => ({ rota: 'painel', nome: r.nome || 'Relógio', motivo: 'relógio completo' })),
    ...dados.fichas.filter((f) => f.enigma.existe && !f.enigma.texto.trim()).map((f) => ({ rota: `ficha-${f.id}`, nome: f.nome, motivo: 'Enigma de Medo sem condição' })),
    ...dados.evidencias.filter((e) => !ligado('evidencia', e)).map((e) => ({ rota: `evidencia-${e.id}`, nome: e.nome, motivo: 'evidência sem vínculo' })),
    ...dados.fichas.filter((f) => f.tipo !== 'ameaca' && f.tipo !== 'agente' && !ligado('ficha', f)).map((f) => ({ rota: `ficha-${f.id}`, nome: f.nome, motivo: 'sem vínculo com nada' })),
    ...dados.locais.filter((l) => !l.descricao.trim()).map((l) => ({ rota: `local-${l.id}`, nome: l.nome, motivo: 'local sem descrição' })),
  ];
}
