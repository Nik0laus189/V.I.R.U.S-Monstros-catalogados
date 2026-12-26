import { useState } from 'react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { TIPOS_FICHA } from '../lib/wiki.js';
import { obterSistema } from '../sistemas/index.js';
import { Filtros } from '../componentes/comuns.jsx';
import Ficha from '../componentes/Ficha.jsx';
import { Retrato } from '../componentes/Identidade.jsx';
import { SelosAmeaca } from '../componentes/SelosAmeaca.jsx';
import { Vazio } from '../componentes/ui.jsx';

export default function Fichas({ aberto }) {
  const { fichas, editando } = useArquivo();
  const [tipo, setTipo] = useState('');
  const [elemento, setElemento] = useState('');
  const [ordem, setOrdem] = useState('nome');
  if (aberto) return <Ficha key={aberto.id} a={aberto} editando={editando} />;

  const lista = fichas.filter((f) => (!tipo || f.tipo === tipo) && (!elemento || f.elemento === elemento || f.elementoSecundario === elemento))
    .sort((a, b) => (ordem === 'vd' ? b.vd - a.vd : a.nome.localeCompare(b.nome, 'pt-BR')));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Filtros rotulo="Tipo de ficha" valor={tipo} aoMudar={setTipo} opcoes={TIPOS_FICHA.map((t) => ({ id: t.id, nome: t.curto, total: fichas.filter((f) => f.tipo === t.id).length }))} />
        <select className="campo !w-auto" aria-label="Filtrar por elemento" value={elemento} onChange={(e) => setElemento(e.target.value)}>
          <option value="">Todos os elementos</option>
          {obterSistema().elementos.map((e) => <option key={e.id}>{e.id}</option>)}
        </select>
        <select className="campo !w-auto" aria-label="Ordenar" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
          <option value="nome">Por nome</option><option value="vd">Por VD</option>
        </select>
      </div>
      {lista.length ? (
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {lista.map((f) => (
            <li key={f.id}>
              <a href={`#ficha-${f.id}`} className="painel flex h-full gap-3 p-3 hover:!border-fosforo hover:bg-painel2">
                <Retrato a={f} className="w-24 shrink-0 self-start" />
                <span className="flex flex-col gap-1.5">
                  <span className="glitch font-crt text-2xl leading-none text-fosforo">{f.nome}</span>
                  <span className="line-clamp-2 text-[13px] text-oliva">{f.modoRapido ? f.npc.papel : [f.classificacao, f.codigo].filter(Boolean).join(', ')}</span>
                  <span className="flex flex-wrap gap-1"><SelosAmeaca a={f} tipo /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : <Vazio>Nenhuma ficha aqui. Crie uma em Novo registro.</Vazio>}
    </div>
  );
}
