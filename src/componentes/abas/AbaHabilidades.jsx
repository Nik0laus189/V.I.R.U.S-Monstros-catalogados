import { Plus } from 'lucide-react';
import { derivar, novaHabilidade } from '../../lib/modelo.js';
import { Area, Selecao, Selo, Texto, Vazio } from '../ui.jsx';
import { editorDeLista, FerramentasItem, opcoesFase } from './AbaAcoes.jsx';

const CATEGORIAS = ['Passiva', 'Reação especial', 'Covil', 'Ritual'];
const TITULOS = { Passiva: 'Poderes passivos', 'Reação especial': 'Reações especiais', Covil: 'Covil e ambiente', Ritual: 'Rituais' };

export default function AbaHabilidades({ a, editando, mudar }) {
  const lista = editorDeLista(mudar, 'habilidades');
  const itens = editando ? a.habilidades : derivar(a).habilidades;
  const categorias = [...new Set([...CATEGORIAS, ...itens.map((h) => h.categoria)])];

  return (
    <div className="space-y-5">
      {categorias.map((cat) => {
        const doTipo = itens.filter((h) => h.categoria === cat);
        if (!doTipo.length && !editando) return null;
        return (
          <section key={cat}>
            <div className="mb-2 flex items-center gap-3">
              <h3 className="font-crt text-xl leading-none text-verde">{TITULOS[cat] ?? cat}</h3>
              <span className="h-px flex-1 bg-borda" />
              {editando && <button className="btn" onClick={() => lista.incluir(novaHabilidade(cat))}><Plus size={16} /> Adicionar</button>}
            </div>
            <div className="space-y-2">
              {doTipo.map((h) => {
                const campo = (k) => ({ valor: h[k], aoMudar: (v) => lista.set(h.id, { [k]: v }, k) });
                return editando ? (
                  <article key={h.id} className="border border-borda bg-fundo2 p-3">
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                      <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
                      <Selecao rotulo="Categoria" opcoes={CATEGORIAS} {...campo('categoria')} />
                      <Selecao rotulo="Disponível em" vazio="Todas as fases" opcoes={opcoesFase(a)} {...campo('fase')} />
                      <Texto rotulo="Custo ou execução" className="col-span-1 md:col-span-3" placeholder="Padrão, 3 PE" {...campo('custo')} />
                      <Texto rotulo="DT" {...campo('dt')} />
                      <Area rotulo="Descrição" className="col-span-2 md:col-span-4" {...campo('descricao')} />
                    </div>
                    <div className="mt-3"><FerramentasItem item={h} lista={lista} /></div>
                  </article>
                ) : (
                  <article key={h.id} className="border border-borda bg-fundo2 p-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h4 className="glitch font-semibold">{h.nome}</h4>
                      {h.custo && <span className="text-[13px] text-oliva">{h.custo}</span>}
                      {h.dt && <Selo>DT {h.dt}</Selo>}
                      {h.fase && <Selo cor="#ffb000">Só nesta fase</Selo>}
                    </div>
                    {h.descricao && <p className="mt-1 whitespace-pre-line text-sm">{h.descricao}</p>}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
      {!itens.length && !editando && <Vazio>Nenhuma habilidade ou ritual nesta fase.</Vazio>}
    </div>
  );
}
