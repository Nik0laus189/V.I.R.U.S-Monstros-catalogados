import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { criarExemplos } from '../sistemas/exemplos.js';
import { carregar, salvar } from '../lib/arquivo.js';
import { duplicar, novaAmeaca, novoId } from '../lib/modelo.js';
import { lerCritico, lerTeste, rolarDano, rolarTeste } from '../lib/dados.js';
import { obterSistema } from '../sistemas/index.js';

const Contexto = createContext(null);
export const useArquivo = () => useContext(Contexto);

const LIMITE_HISTORICO = 40;
const LIMITE_LOG = 150;

function inicial() {
  const salvo = carregar();
  const ameacas = salvo?.ameacas ?? criarExemplos();
  return {
    ameacas,
    ativaId: ameacas.some((a) => a.id === salvo?.ativaId) ? salvo.ativaId : ameacas[0]?.id ?? null,
    log: (Array.isArray(salvo?.log) ? salvo.log : []).filter((x) => x && x.id && typeof x.titulo === 'string'),
    rodada: Number(salvo?.rodada) || 1,
    vhs: salvo?.vhs ?? true,
    passado: [],
    marca: null,
  };
}

// Guarda o estado anterior das fichas. Digitação contínua no mesmo campo vira um passo só.
function comHistorico(s, mudanca, marca) {
  const agora = Date.now();
  const mesma = marca && s.marca?.nome === marca && agora - s.marca.em < 1200;
  const { ameacas, ativaId, rodada } = s;
  return {
    ...s, ...mudanca,
    passado: mesma ? s.passado : [...s.passado, { ameacas, ativaId, rodada }].slice(-LIMITE_HISTORICO),
    marca: marca ? { nome: marca, em: agora } : null,
  };
}

function redutor(s, a) {
  switch (a.tipo) {
    case 'atualizar': {
      const ameacas = s.ameacas.map((x) => (x.id === a.id ? a.fn(x) : x));
      return comHistorico(s, { ameacas }, a.marca && `${a.id}:${a.marca}`);
    }
    case 'todas':
      return comHistorico(s, { ameacas: s.ameacas.map(a.fn), ...a.extra });
    case 'nova': return comHistorico(s, { ameacas: [...s.ameacas, a.ameaca], ativaId: a.ameaca.id });
    case 'excluir': {
      const i = s.ameacas.findIndex((x) => x.id === a.id);
      const ameacas = s.ameacas.filter((x) => x.id !== a.id);
      return comHistorico(s, { ameacas, ativaId: ameacas[Math.min(i, ameacas.length - 1)]?.id ?? null });
    }
    case 'substituir': return comHistorico(s, { ameacas: a.ameacas, ativaId: a.ameacas[0]?.id ?? null, rodada: 1 });
    case 'importar': {
      const usados = new Set(s.ameacas.map((x) => x.id));
      const novas = a.ameacas.map((x) => {
        const id = usados.has(x.id) ? novoId() : x.id;
        usados.add(id);
        return { ...x, id };
      });
      return comHistorico(s, { ameacas: [...s.ameacas, ...novas], ativaId: novas[0].id });
    }
    case 'desfazer': {
      const antes = s.passado.at(-1);
      return antes ? { ...s, ...antes, passado: s.passado.slice(0, -1), marca: null } : s;
    }
    case 'ativar': return { ...s, ativaId: a.id };
    case 'vhs': return { ...s, vhs: !s.vhs };
    case 'log': return { ...s, log: [a.item, ...s.log].slice(0, LIMITE_LOG) };
    case 'limparLog': return { ...s, log: [] };
    default: return s;
  }
}

export function ArquivoProvider({ children }) {
  const [s, despachar] = useReducer(redutor, null, inicial);
  const [modDados, setModDados] = useState(0);
  const [falhaAoSalvar, setFalha] = useState(false);

  const { ameacas, ativaId, log, rodada, vhs } = s;
  useEffect(() => {
    const gravar = () => setFalha(!salvar({ ameacas, ativaId, log, rodada, vhs }));
    const t = setTimeout(gravar, 200);
    window.addEventListener('pagehide', gravar);
    return () => { clearTimeout(t); window.removeEventListener('pagehide', gravar); };
  }, [ameacas, ativaId, log, rodada, vhs]);

  const registrar = useCallback((item) => {
    const completo = { id: novoId(), hora: new Date().toLocaleTimeString('pt-BR'), ...item };
    despachar({ tipo: 'log', item: completo });
    return completo;
  }, []);

  const atualizar = useCallback((id, mudanca, marca) => {
    despachar({ tipo: 'atualizar', id, marca, fn: typeof mudanca === 'function' ? mudanca : (x) => ({ ...x, ...mudanca }) });
  }, []);

  const rolagens = useMemo(() => {
    const teste = (ameaca, titulo, params) => {
      const r = rolarTeste(params, modDados);
      registrar({
        tipo: 'teste', ameaca: ameaca?.nome ?? '', titulo, formula: r.formula, total: r.total,
        detalhe: `[${r.dados.join(', ')}] fica ${r.natural}`,
        destaque: r.natural === 20 ? 'critico' : r.natural === 1 ? 'falha' : null,
      });
      return r;
    };
    return {
      teste,
      atributo: (a, attr, bonus = 0) => {
        const sis = obterSistema(a.sistema);
        return teste(a, attr.nome, { ...sis.dadosDoAtributo(a.atributos[attr.id] ?? 0), bonus });
      },
      pericia: (a, p) => {
        const sis = obterSistema(a.sistema);
        const dados = p.dados !== '' && Number.isFinite(Number(p.dados)) ? Number(p.dados) : a.atributos[p.atributo] ?? 0;
        return teste(a, p.nome, { ...sis.dadosDoAtributo(dados), bonus: p.bonus });
      },
      ataque: (a, acao) => {
        const lido = lerTeste(acao.teste);
        if (!lido) return registrar({ tipo: 'erro', ameaca: a.nome, titulo: acao.nome, detalhe: `Teste de ataque inválido: "${acao.teste}". Use algo como 2d20+20.` });
        const { margem } = lerCritico(acao.critico);
        const vezes = Math.min(10, Math.max(1, acao.repeticoes));
        for (let i = 1; i <= vezes; i++) {
          const r = rolarTeste(lido, modDados);
          const critico = r.natural >= margem;
          registrar({
            tipo: 'ataque', ameaca: a.nome, titulo: vezes > 1 ? `${acao.nome} (${i} de ${vezes})` : acao.nome,
            formula: r.formula, total: r.total, detalhe: `[${r.dados.join(', ')}] fica ${r.natural}`,
            destaque: critico ? 'critico' : r.natural === 1 ? 'falha' : null,
            seguinte: acao.dano ? { ameacaId: a.id, acao, critico } : null,
          });
        }
      },
      dano: (a, acao, critico = false) => {
        const { mult } = lerCritico(acao.critico);
        const r = rolarDano(acao.dano, critico ? mult : 1);
        if (!r) return registrar({ tipo: 'erro', ameaca: a.nome, titulo: acao.nome, detalhe: `Dano inválido: "${acao.dano}". Use algo como 3d10+12 Corte.` });
        registrar({
          tipo: 'dano', ameaca: a.nome, titulo: acao.nome, formula: critico ? `crítico x${mult}` : 'dano', total: r.total,
          partes: r.partes, destaque: critico ? 'critico' : null,
        });
      },
    };
  }, [modDados, registrar]);

  const valor = {
    ...s, falhaAoSalvar, modDados, setModDados, rolar: rolagens, registrar, atualizar,
    ativa: ameacas.find((a) => a.id === ativaId) ?? null,
    podeDesfazer: s.passado.length > 0,
    desfazer: () => despachar({ tipo: 'desfazer' }),
    ativar: (id) => despachar({ tipo: 'ativar', id }),
    alternarVhs: () => despachar({ tipo: 'vhs' }),
    limparLog: () => despachar({ tipo: 'limparLog' }),
    criar: () => despachar({ tipo: 'nova', ameaca: novaAmeaca({ nome: 'Nova ameaça' }) }),
    duplicarAmeaca: (a) => despachar({ tipo: 'nova', ameaca: duplicar(a, ameacas) }),
    excluir: (id) => despachar({ tipo: 'excluir', id }),
    importar: (lista) => despachar({ tipo: 'importar', ameacas: lista }),
    substituir: (lista) => despachar({ tipo: 'substituir', ameacas: lista }),
    alterarTodas: (fn, extra) => despachar({ tipo: 'todas', fn, extra }),
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
