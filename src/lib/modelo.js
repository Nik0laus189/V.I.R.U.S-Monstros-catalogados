import { obterSistema, SISTEMA_PADRAO } from '../sistemas/index.js';

export const novoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const novaFase = (nome = 'Forma única', pvMax = 50) => ({ id: novoId(), nome, descricao: '', pvMax, pvAtual: pvMax, defesaBonus: 0 });
export const novaAcao = () => ({ id: novoId(), nome: 'Novo ataque', tipo: 'Padrão', repeticoes: 1, teste: '2d20+5', dano: '1d6+2 Impacto', critico: 'x2', alcance: 'Adjacente', efeito: '', fase: '' });
export const novaPericia = (nome, atributo) => ({ id: novoId(), nome, atributo, bonus: 5, dados: '' });
export const novaHabilidade = (categoria) => ({ id: novoId(), categoria, nome: categoria === 'Ritual' ? 'Novo ritual' : 'Nova habilidade', custo: '', dt: '', descricao: '', fase: '' });
export const novaCondicao = (p) => ({ id: novoId(), nome: p.nome, efeito: p.efeito ?? '', defesa: p.defesa ?? 0, rodadas: p.rodadas ?? 0, custom: !!p.custom });

export function novaAmeaca(parcial = {}) {
  const sistema = obterSistema(parcial.sistema);
  const recursos = Object.fromEntries((sistema.recursosAgente ?? []).map((r) => [r.id, { atual: r.padrao, max: r.padrao }]));
  return {
    id: novoId(),
    sistema: SISTEMA_PADRAO,
    tipo: 'ameaca',
    modoRapido: false,
    fixado: false,
    nome: 'Ameaça sem nome',
    codigo: '',
    classificacao: 'Criatura',
    retrato: '',
    retratoVhs: true,
    vd: 20,
    elemento: '',
    elementoSecundario: '',
    subtipo: '',
    tamanho: 'Médio',
    deslocamento: '9m / 6 quadrados',
    sentidos: '',
    enigma: {
      existe: false, texto: '', resolvido: false, imuneEnquantoAtivo: false,
      aoResolver: { aplicar: true, zerarRD: true, removerImunidades: true, vulneravelA: [], defesa: 0, pvPerdidos: 0 },
      pvRetirados: 0,
    },
    fases: [novaFase()],
    faseAtual: 0,
    defesa: 15,
    defesaBonus: 0,
    presenca: { existe: false, dt: 15, dano: '2d6 Mental', nexImune: 25, descricao: '' },
    atributos: Object.fromEntries(sistema.atributos.map((a) => [a.id, 1])),
    acoes: [],
    resistencias: {},
    imunidadesExtras: '',
    pericias: [],
    habilidades: [],
    condicoes: [],
    npc: { papel: '', afiliacao: '', status: 'Vivo', atitude: '', motivacao: '', segredo: '', falas: '' },
    agente: { jogador: '', classe: '', nex: 5, recursos },
    notas: { aparencia: '', comportamento: '', fraquezas: '', ganchos: '' },
    emMesa: false,
    iniciativa: null,
    ...parcial,
  };
}

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const num = (v, padrao) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : padrao);

// Só aceita campos conhecidos, com o tipo do molde: um JSON torto não pode quebrar a tela.
export function encaixar(molde, dado) {
  const saida = {};
  for (const [k, padrao] of Object.entries(molde)) {
    const v = obj(dado)[k];
    if (typeof padrao === 'number') saida[k] = num(v, padrao);
    else if (typeof padrao === 'boolean') saida[k] = typeof v === 'boolean' ? v : padrao;
    else if (typeof padrao === 'string') saida[k] = typeof v === 'string' || typeof v === 'number' ? String(v) : padrao;
    else if (Array.isArray(padrao)) saida[k] = Array.isArray(v) ? v : padrao;
    else if (padrao && typeof padrao === 'object') saida[k] = encaixar(padrao, v);
    else saida[k] = padrao;
  }
  return saida;
}

/** Ids viram parte do endereço da página, então só letras, números, _ e -. */
export const limparId = (id) => String(id).replace(/[^\w-]/g, '_');

export const lista = (v, molde, montar = (x) => encaixar(molde(), x)) => {
  const vistos = new Set();
  return (Array.isArray(v) ? v : []).filter((x) => x && typeof x === 'object').map((x) => {
    const item = montar(x);
    item.id = limparId(item.id);
    if (vistos.has(item.id)) item.id = novoId();
    vistos.add(item.id);
    return item;
  });
};

/** Completa campos ausentes de fichas antigas ou importadas. */
export function normalizar(bruta) {
  const a = encaixar(novaAmeaca(), bruta);
  a.sistema = obterSistema(a.sistema).id;
  const sis = obterSistema(a.sistema);
  a.fases = lista(a.fases, novaFase);
  if (!a.fases.length) a.fases = [novaFase()];
  a.fases = a.fases.map((f) => ({ ...f, pvMax: Math.max(1, f.pvMax), pvAtual: Math.min(Math.max(1, f.pvMax), Math.max(0, f.pvAtual)) }));
  a.faseAtual = Math.min(Math.max(0, Math.trunc(a.faseAtual)), a.fases.length - 1);
  a.acoes = lista(a.acoes, novaAcao);
  a.pericias = lista(a.pericias, () => novaPericia('Perícia', sis.atributos[0].id));
  a.habilidades = lista(a.habilidades, () => novaHabilidade('Passiva'));
  a.condicoes = lista(a.condicoes, () => novaCondicao({ nome: 'Condição' }));
  a.resistencias = Object.fromEntries(
    Object.entries(obj(obj(bruta).resistencias)).map(([t, r]) => [t, { rd: Math.max(0, num(obj(r).rd, 0)), estado: ['imune', 'vulneravel'].includes(obj(r).estado) ? r.estado : 'normal' }])
  );
  a.enigma.aoResolver.vulneravelA = a.enigma.aoResolver.vulneravelA.filter((t) => typeof t === 'string');
  for (const r of Object.values(a.agente.recursos)) { r.max = Math.max(0, r.max); r.atual = Math.min(r.max, Math.max(0, r.atual)); }
  a.iniciativa = num(obj(bruta).iniciativa, null);
  if (!/^(data:image\/|https?:\/\/)/i.test(a.retrato)) a.retrato = '';
  return a;
}

export function duplicar(a, existentes) {
  const base = a.nome.replace(/ \(\d+\)$/, '');
  let n = 2;
  while (existentes.some((x) => x.nome === `${base} (${n})`)) n++;
  return { ...structuredClone(a), id: novoId(), nome: `${base} (${n})`, fixado: false, ...('iniciativa' in a ? { iniciativa: null } : {}) };
}

/** Valores efetivos: ficha base + fase + enigma + condições. A ficha original nunca é sobrescrita. */
export function derivar(a) {
  const sis = obterSistema(a.sistema);
  const fase = a.fases[a.faseAtual] ?? a.fases[0];
  const enigmaAtivo = a.enigma.existe && !a.enigma.resolvido;
  const ajuste = a.enigma.existe && a.enigma.resolvido && a.enigma.aoResolver.aplicar ? a.enigma.aoResolver : null;

  const resistencias = {};
  for (const t of sis.tiposDeDano) {
    const r = { rd: 0, estado: 'normal', ...a.resistencias[t] };
    if (ajuste?.zerarRD) r.rd = 0;
    if (ajuste?.removerImunidades && r.estado === 'imune') r.estado = 'normal';
    if (ajuste?.vulneravelA.includes(t)) r.estado = 'vulneravel';
    resistencias[t] = r;
  }

  // Condições de livro com o mesmo efeito não acumulam (vale a pior); as personalizadas somam.
  const livro = Math.min(0, ...a.condicoes.filter((c) => !c.custom).map((c) => c.defesa));
  const custom = a.condicoes.filter((c) => c.custom).reduce((s, c) => s + c.defesa, 0);
  const parcelas = [
    ['base', a.defesa],
    ['forma', fase.defesaBonus],
    ['bônus', a.defesaBonus],
    ['condições', livro + custom],
    ['enigma', ajuste?.defesa ?? 0],
  ].filter(([n, v]) => n === 'base' || v);

  return {
    sis, fase, enigmaAtivo, ajuste, resistencias, parcelas,
    defesa: parcelas.reduce((s, [, v]) => s + v, 0),
    imuneTotal: enigmaAtivo && a.enigma.imuneEnquantoAtivo,
    acoes: a.acoes.filter((x) => !x.fase || x.fase === fase.id),
    habilidades: a.habilidades.filter((x) => !x.fase || x.fase === fase.id),
    machucado: fase.pvAtual > 0 && fase.pvAtual <= fase.pvMax / 2,
    proximaFase: a.fases[a.faseAtual + 1] ?? null,
  };
}

/** Aplica RD, imunidade e vulnerabilidade a uma quantia de dano. */
export function calcularDano(a, valor, tipo) {
  const v = derivar(a);
  if (v.imuneTotal) return { final: 0, motivo: 'imune enquanto o Enigma estiver ativo' };
  const r = v.resistencias[tipo];
  if (!r) return { final: valor, motivo: '' };
  if (r.estado === 'imune') return { final: 0, motivo: `imune a ${tipo}` };
  const vul = r.estado === 'vulneravel';
  const bruto = vul ? Math.floor(valor * v.sis.multiplicadorVulnerabilidade) : valor;
  const motivo = [vul && `vulnerável ×${v.sis.multiplicadorVulnerabilidade}`, r.rd && `RD ${r.rd}`].filter(Boolean).join(', ');
  return { final: Math.max(0, bruto - r.rd), motivo };
}

export const mudarFase = (a, id, mudanca) => ({ ...a, fases: a.fases.map((f) => (f.id === id ? { ...f, ...mudanca } : f)) });

export function definirPV(a, valor) {
  const f = a.fases[a.faseAtual];
  return mudarFase(a, f.id, { pvAtual: Math.max(0, Math.min(f.pvMax, Math.round(valor))) });
}

export function alternarEnigma(a) {
  const f = a.fases[a.faseAtual];
  const { aoResolver } = a.enigma;
  if (!a.enigma.resolvido) {
    const tirar = aoResolver.aplicar ? Math.min(f.pvAtual, Math.max(0, aoResolver.pvPerdidos)) : 0;
    return definirPV({ ...a, enigma: { ...a.enigma, resolvido: true, pvRetirados: tirar } }, f.pvAtual - tirar);
  }
  return definirPV({ ...a, enigma: { ...a.enigma, resolvido: false, pvRetirados: 0 } }, f.pvAtual + a.enigma.pvRetirados);
}

/** Volta a ameaça ao início do combate, sem tocar na ficha. */
export const restaurar = (a) => ({
  ...a, faseAtual: 0, condicoes: [], iniciativa: null, defesaBonus: 0,
  fases: a.fases.map((f) => ({ ...f, pvAtual: f.pvMax })),
  enigma: { ...a.enigma, resolvido: false, pvRetirados: 0 },
});

/** Muda um recurso de agente (Sanidade, PE...) respeitando os limites. */
export const mudarRecurso = (a, id, mudanca) => {
  const r = { ...a.agente.recursos[id], ...mudanca };
  r.max = Math.max(0, r.max);
  r.atual = Math.max(0, Math.min(r.max, r.atual));
  return { ...a, agente: { ...a.agente, recursos: { ...a.agente.recursos, [id]: r } } };
};

export const faixaVD = (sis, vd) => sis.faixasVD.find((f) => vd <= f.ate) ?? sis.faixasVD.at(-1);
export const corElemento = (sis, id) => sis.elementos.find((e) => e.id === id)?.cor ?? '#7fb08a';
