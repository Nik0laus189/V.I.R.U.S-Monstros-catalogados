import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { criarExemplos } from '../sistemas/exemplos.js';
import { CHAVE, carregar, lerSalvo, salvar } from '../lib/arquivo.js';
import { novoId } from '../lib/modelo.js';
import { removerRegistro } from '../lib/wiki.js';
import { lerCritico, lerTeste, rolarDano, rolarTeste } from '../lib/dados.js';
import { obterSistema } from '../sistemas/index.js';

const Contexto = createContext(null);
export const useArquivo = () => useContext(Contexto);

const LIMITE_HISTORICO = 40;
const LIMITE_LOG = 150;

function inicial() {
  const salvo = carregar();
  return { dados: salvo?.dados ?? criarExemplos(), log: salvo?.log ?? [], vhs: salvo?.vhs ?? true, telaSegura: salvo?.telaSegura ?? false, passado: [], marca: null };
}

function redutor(s, a) {
  switch (a.tipo) {
    case 'mudar': {
      const dados = a.fn(s.dados);
      if (dados === s.dados) return s;
      // Digitação contínua no mesmo campo vira um passo só no Desfazer.
      const agora = Date.now();
      const mesma = a.marca && s.marca?.nome === a.marca && agora - s.marca.em < 1200;
      return { ...s, dados, passado: mesma ? s.passado : [...s.passado, s.dados].slice(-LIMITE_HISTORICO), marca: a.marca ? { nome: a.marca, em: agora } : null };
    }
    case 'desfazer': return s.passado.length ? { ...s, dados: s.passado.at(-1), passado: s.passado.slice(0, -1), marca: null } : s;
    case 'recarregar': return { ...s, ...a.salvo, passado: [], marca: null };
    case 'alternar': return { ...s, [a.chave]: !s[a.chave] };
    case 'log': return { ...s, log: [a.item, ...s.log].slice(0, LIMITE_LOG) };
    case 'limparLog': return { ...s, log: [] };
    default: return s;
  }
}

const aplicar = (mudanca, x) => (typeof mudanca === 'function' ? mudanca(x) : { ...x, ...mudanca });

export function ArquivoProvider({ children }) {
  const [s, despachar] = useReducer(redutor, null, inicial);
  const [modDados, setModDados] = useState(0);
  const [editando, setEditando] = useState(false);
  const [falhaAoSalvar, setFalha] = useState(false);

  const { dados, log, vhs, telaSegura } = s;
  useEffect(() => {
    const gravar = () => setFalha(!salvar({ dados, log, vhs, telaSegura }));
    const t = setTimeout(gravar, 200);
    window.addEventListener('pagehide', gravar);
    return () => { clearTimeout(t); window.removeEventListener('pagehide', gravar); };
  }, [dados, log, vhs, telaSegura]);

  // Outra aba do app salvou: acompanha, para uma aba não apagar o trabalho da outra.
  useEffect(() => {
    const outraAba = (e) => {
      const salvo = e.key === CHAVE && e.newValue && lerSalvo(e.newValue);
      if (salvo) despachar({ tipo: 'recarregar', salvo });
    };
    window.addEventListener('storage', outraAba);
    return () => window.removeEventListener('storage', outraAba);
  }, []);

  const mudarDados = useCallback((fn, marca) => despachar({ tipo: 'mudar', fn, marca }), []);
  /** Muda um item de qualquer coleção (fichas, locais, evidencias, eventos, revelacoes, relogios). */
  const mudarItem = useCallback((colecao, id, mudanca, marca) => {
    mudarDados((d) => ({ ...d, [colecao]: d[colecao].map((x) => (x.id === id ? aplicar(mudanca, x) : x)) }), marca && `${id}:${marca}`);
  }, [mudarDados]);
  const incluir = useCallback((colecao, item) => mudarDados((d) => ({ ...d, [colecao]: [...d[colecao], item] })), [mudarDados]);
  const retirar = useCallback((colecao, id) => mudarDados((d) => ({ ...d, [colecao]: d[colecao].filter((x) => x.id !== id) })), [mudarDados]);

  const registrar = useCallback((item) => {
    const completo = { id: novoId(), hora: new Date().toLocaleTimeString('pt-BR'), ...item };
    despachar({ tipo: 'log', item: completo });
    return completo;
  }, []);

  const atualizar = useCallback((id, mudanca, marca) => mudarItem('fichas', id, mudanca, marca), [mudarItem]);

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
    dados, fichas: dados.fichas, log, vhs, telaSegura, falhaAoSalvar,
    modDados, setModDados, editando, setEditando, rolar: rolagens, registrar,
    mudarDados, mudarItem, incluir, retirar, atualizar,
    podeDesfazer: s.passado.length > 0,
    desfazer: () => despachar({ tipo: 'desfazer' }),
    alternarVhs: () => despachar({ tipo: 'alternar', chave: 'vhs' }),
    alternarTelaSegura: () => despachar({ tipo: 'alternar', chave: 'telaSegura' }),
    limparLog: () => despachar({ tipo: 'limparLog' }),
    excluir: (tipo, id) => mudarDados((d) => removerRegistro(d, tipo, id)),
  };
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
