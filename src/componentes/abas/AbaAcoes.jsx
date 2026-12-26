import { ArrowDown, ArrowUp, Copy, Crosshair, Dices, Plus, Skull, Trash2 } from 'lucide-react';
import { derivar, novaAcao, novoId } from '../../lib/modelo.js';
import { lerCritico, lerDano, lerTeste } from '../../lib/dados.js';
import { useArquivo } from '../../estado/ArquivoContext.jsx';
import { Area, Numero, Selecao, Selo, Sugestao, Texto, Vazio } from '../ui.jsx';

export function BotoesAcao({ a, acao }) {
  const { rolar } = useArquivo();
  const { mult } = lerCritico(acao.critico);
  if (!acao.teste && !acao.dano) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {acao.teste && <button className="btn btn-cheio" onClick={() => rolar.ataque(a, acao)}><Crosshair size={16} /> Rolar ataque{acao.repeticoes > 1 ? ` ×${acao.repeticoes}` : ''}</button>}
      {acao.dano && <button className="btn" onClick={() => rolar.dano(a, acao)}><Dices size={16} /> Rolar dano</button>}
      {acao.dano && acao.critico && <button className="btn btn-perigo" onClick={() => rolar.dano(a, acao, true)}><Skull size={16} /> Crítico x{mult}</button>}
    </div>
  );
}

/** Mexe em um item de uma lista da ficha (ações, perícias, habilidades...). */
export function editorDeLista(mudar, chave) {
  const trocar = (fn, marca) => mudar((x) => ({ ...x, [chave]: fn(x[chave]) }), marca);
  return {
    incluir: (item) => trocar((l) => [...l, item]),
    set: (id, m, marca) => trocar((l) => l.map((i) => (i.id === id ? { ...i, ...m } : i)), marca && `${id}:${marca}`),
    remover: (id) => trocar((l) => l.filter((i) => i.id !== id)),
    copiar: (item) => trocar((l) => l.flatMap((i) => (i.id === item.id ? [i, { ...i, id: novoId(), nome: `${i.nome} (cópia)` }] : [i]))),
    mover: (id, passo) => trocar((l) => {
      const i = l.findIndex((x) => x.id === id);
      const j = i + passo;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    }),
  };
}

export function FerramentasItem({ item, lista }) {
  return (
    <div className="flex gap-1.5">
      <button className="btn btn-icone" aria-label={`Subir ${item.nome}`} onClick={() => lista.mover(item.id, -1)}><ArrowUp size={16} /></button>
      <button className="btn btn-icone" aria-label={`Descer ${item.nome}`} onClick={() => lista.mover(item.id, 1)}><ArrowDown size={16} /></button>
      <button className="btn btn-icone" aria-label={`Duplicar ${item.nome}`} onClick={() => lista.copiar(item)}><Copy size={16} /></button>
      <button className="btn btn-icone btn-perigo" aria-label={`Excluir ${item.nome}`} onClick={() => lista.remover(item.id)}><Trash2 size={16} /></button>
    </div>
  );
}

export const opcoesFase = (a) => a.fases.map((f) => ({ id: f.id, nome: f.nome }));

function EditorAcao({ a, acao, lista, sis }) {
  const campo = (k) => ({ valor: acao[k], aoMudar: (v) => lista.set(acao.id, { [k]: v }, k) });
  const erroTeste = acao.teste && !lerTeste(acao.teste);
  const erroDano = acao.dano && !lerDano(acao.dano);
  return (
    <article className="border border-borda bg-fundo2 p-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
        <Selecao rotulo="Tipo de ação" opcoes={sis.tiposDeAcao} {...campo('tipo')} />
        <Numero rotulo="Ataques" min={1} max={10} {...campo('repeticoes')} />
        <Texto rotulo="Teste de ataque" placeholder="2d20+20 (vazio = sem teste)" className="col-span-2" {...campo('teste')} />
        <Texto rotulo="Dano" placeholder="3d10+12 Corte + 2d6 Sangue" className="col-span-2" {...campo('dano')} />
        <Texto rotulo="Crítico" placeholder="18/x3" {...campo('critico')} />
        <Sugestao rotulo="Alcance" opcoes={sis.alcances} {...campo('alcance')} />
        <Selecao rotulo="Disponível em" className="col-span-2" vazio="Todas as fases" opcoes={opcoesFase(a)} {...campo('fase')} />
        <Area rotulo="Efeito extra ou condição" linhas={2} className="col-span-2 md:col-span-4" {...campo('efeito')} />
      </div>
      {(erroTeste || erroDano) && (
        <p role="alert" className="mt-2 text-sm text-perigo">
          {erroTeste ? 'Teste não reconhecido: use o formato 2d20+20. ' : ''}{erroDano ? 'Dano não reconhecido: use o formato 3d10+12 Corte.' : ''}
        </p>
      )}
      <div className="mt-3"><FerramentasItem item={acao} lista={lista} /></div>
    </article>
  );
}

export default function AbaAcoes({ a, editando, mudar }) {
  const { sis, acoes } = derivar(a);
  const lista = editorDeLista(mudar, 'acoes');

  if (editando) {
    return (
      <div className="space-y-3">
        {a.acoes.map((x) => <EditorAcao key={x.id} a={a} acao={x} lista={lista} sis={sis} />)}
        {!a.acoes.length && <Vazio>Nenhuma ação ainda. Adicione o primeiro ataque.</Vazio>}
        <button className="btn min-h-[44px] w-full" onClick={() => lista.incluir(novaAcao())}><Plus size={16} /> Adicionar ação</button>
      </div>
    );
  }
  if (!acoes.length) return <Vazio>Nenhuma ação nesta fase. Use o modo Edição para adicionar.</Vazio>;
  const tipos = [...new Set([...sis.tiposDeAcao, ...acoes.map((x) => x.tipo)])];
  return (
    <div className="space-y-5">
      {tipos.filter((t) => acoes.some((x) => x.tipo === t)).map((tipo) => (
        <section key={tipo}>
          <h3 className="mb-2 flex items-center gap-3 font-crt text-xl leading-none text-verde">{tipo}<span className="h-px flex-1 bg-borda" /></h3>
          <div className="space-y-2">
            {acoes.filter((x) => x.tipo === tipo).map((x) => (
              <article key={x.id} className="border border-borda bg-fundo2 p-3">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h4 className="glitch font-semibold text-texto">{x.nome}</h4>
                  {x.alcance && <span className="text-[13px] text-oliva">{x.alcance}</span>}
                  {x.fase && <Selo cor="#ffb000">Só nesta fase</Selo>}
                </div>
                {(x.teste || x.dano) && (
                  <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
                    {x.teste && <span><span className="text-oliva">Ataque</span> {x.teste}</span>}
                    {x.dano && <span><span className="text-oliva">Dano</span> {x.dano}</span>}
                    {x.critico && <span><span className="text-oliva">Crítico</span> {x.critico}</span>}
                  </p>
                )}
                {x.efeito && <p className="mt-1 whitespace-pre-line text-sm text-texto/90">{x.efeito}</p>}
                <div className="mt-2 empty:hidden"><BotoesAcao a={a} acao={x} /></div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
