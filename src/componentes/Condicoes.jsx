import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { derivar, novaCondicao } from '../lib/modelo.js';
import { sinal } from '../lib/dados.js';
import { Numero, Texto } from './ui.jsx';
import { editorDeLista } from './abas/AbaAcoes.jsx';

export function AdicionarCondicao({ a, mudar }) {
  const { sis } = derivar(a);
  const livres = sis.condicoes.filter((c) => !a.condicoes.some((x) => x.nome === c.nome));
  return (
    <select className="campo" aria-label="Adicionar condição" value="" onChange={(e) => {
      const c = sis.condicoes.find((x) => x.nome === e.target.value);
      if (c) editorDeLista(mudar, 'condicoes').incluir(novaCondicao(c));
    }}>
      <option value="">Adicionar condição</option>
      {livres.map((c) => <option key={c.nome}>{c.nome}</option>)}
    </select>
  );
}

export function CondicoesAtivas({ a, mudar, compacta }) {
  const lista = editorDeLista(mudar, 'condicoes');
  if (!a.condicoes.length) return compacta ? null : <p className="text-sm text-oliva">Nenhuma condição ativa.</p>;
  return (
    <ul className={compacta ? 'flex flex-wrap gap-1.5' : 'grid gap-2 md:grid-cols-2'}>
      {a.condicoes.map((c) => compacta ? (
        <li key={c.id} className="flex items-center border border-ambar/60 bg-ambar/10 pl-2 text-sm text-ambar" title={c.efeito}>
          {c.nome}{c.rodadas > 0 && ` (${c.rodadas})`}
          <button className="flex h-8 w-8 items-center justify-center hover:text-texto" aria-label={`Remover ${c.nome}`} onClick={() => lista.remover(c.id)}><X size={14} /></button>
        </li>
      ) : (
        <li key={c.id} className="border border-ambar/60 bg-ambar/5 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-ambar">{c.nome}{c.defesa ? <span className="font-normal"> ({sinal(c.defesa)} Defesa)</span> : null}</span>
            <button className="btn btn-icone min-h-[32px] !w-8" aria-label={`Remover ${c.nome}`} onClick={() => lista.remover(c.id)}><X size={16} /></button>
          </div>
          {c.efeito && <p className="text-sm">{c.efeito}</p>}
          <div className="mt-2 flex items-center gap-2 text-[13px] text-oliva">
            <button className="btn btn-icone min-h-[32px] !w-8" disabled={!c.rodadas} aria-label="Menos uma rodada" onClick={() => lista.set(c.id, { rodadas: Math.max(0, c.rodadas - 1) })}><Minus size={14} /></button>
            <span>{c.rodadas ? `${c.rodadas} rodada${c.rodadas > 1 ? 's' : ''}` : 'Sem duração'}</span>
            <button className="btn btn-icone min-h-[32px] !w-8" aria-label="Mais uma rodada" onClick={() => lista.set(c.id, { rodadas: c.rodadas + 1 })}><Plus size={14} /></button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CondicaoPersonalizada({ mudar }) {
  const vazio = { nome: '', efeito: '', defesa: 0, rodadas: 0 };
  const [c, setC] = useState(vazio);
  const set = (k) => (v) => setC({ ...c, [k]: v });
  return (
    <form className="grid grid-cols-2 items-end gap-2 md:grid-cols-[1fr_1.6fr_80px_80px_auto]" onSubmit={(e) => {
      e.preventDefault();
      if (!c.nome.trim()) return;
      editorDeLista(mudar, 'condicoes').incluir(novaCondicao({ ...c, nome: c.nome.trim(), custom: true }));
      setC(vazio);
    }}>
      <Texto rotulo="Condição própria" placeholder="Memória fragmentada" valor={c.nome} aoMudar={set('nome')} className="max-md:col-span-2" />
      <Texto rotulo="Efeito" valor={c.efeito} aoMudar={set('efeito')} className="max-md:col-span-2" />
      <Numero rotulo="Defesa" min={-99} max={99} valor={c.defesa} aoMudar={set('defesa')} />
      <Numero rotulo="Rodadas" min={0} max={99} valor={c.rodadas} aoMudar={set('rodadas')} />
      <button className="btn max-md:col-span-2" disabled={!c.nome.trim()}><Plus size={16} /> Criar</button>
    </form>
  );
}
