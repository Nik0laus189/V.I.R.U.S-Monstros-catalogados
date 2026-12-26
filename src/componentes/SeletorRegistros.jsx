import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { TIPOS_FICHA } from '../lib/wiki.js';
import { combina } from '../lib/texto.js';
import { SelosAmeaca } from './SelosAmeaca.jsx';

export default function SeletorRegistros({ ativa }) {
  const { fichas } = useArquivo();
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => !ref.current?.contains(e.target) && setAberto(false);
    const esc = (e) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);

  const visiveis = fichas.filter((a) => (!tipo || a.tipo === tipo) && combina(`${a.nome} ${a.codigo} ${a.classificacao} ${a.elemento} VD ${a.vd}`, busca));

  return (
    <div ref={ref} className="relative w-full md:w-[340px]">
      <button className="flex min-h-[44px] w-full items-center gap-2 border border-borda bg-painel px-3 text-left hover:border-fosforo"
        onClick={() => { setAberto(!aberto); setBusca(''); }} aria-expanded={aberto} aria-label="Abrir uma ficha">
        <span className={`flex-1 truncate ${ativa ? 'font-semibold' : 'text-oliva'}`}>{ativa?.nome ?? 'Abrir uma ficha'}</span>
        {ativa && <span className="hidden gap-1 sm:flex"><SelosAmeaca a={{ ...ativa, elemento: '' }} curto /></span>}
        <ChevronDown size={18} className="shrink-0 text-verde" />
      </button>
      {aberto && (
        <div className="surge absolute left-0 top-full z-40 mt-1 w-full border border-fosforo/50 bg-painel shadow-2xl shadow-black md:w-[480px]">
          <div className="flex items-center gap-2 border-b border-borda px-3">
            <Search size={16} className="shrink-0 text-oliva" />
            <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, código ou elemento" aria-label="Filtrar fichas"
              className="min-h-[44px] w-full bg-transparent text-base outline-none placeholder:text-oliva md:text-sm" />
          </div>
          <div className="flex flex-wrap gap-1 border-b border-borda p-2" role="group" aria-label="Tipo">
            {[{ id: '', curto: 'Todos' }, ...TIPOS_FICHA].map((t) => (
              <button key={t.id} aria-pressed={tipo === t.id} className={`btn min-h-[32px] px-2 ${tipo === t.id ? 'border-fosforo text-fosforo' : 'font-normal'}`} onClick={() => setTipo(t.id)}>{t.curto}</button>
            ))}
          </div>
          <ul className="max-h-[45vh] overflow-y-auto">
            {visiveis.map((a) => (
              <li key={a.id}>
                <button className={`flex w-full flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2.5 text-left hover:bg-painel2 ${a.id === ativa?.id ? 'bg-painel2 text-fosforo' : ''}`}
                  onClick={() => { irPara(`ficha-${a.id}`); setAberto(false); }}>
                  <span className="w-full truncate font-semibold sm:w-auto sm:flex-1">{a.nome}</span>
                  <span className="flex flex-wrap gap-1"><SelosAmeaca a={a} curto tipo /></span>
                </button>
              </li>
            ))}
            {!visiveis.length && <li className="p-4 text-sm text-oliva">Nenhuma ficha encontrada.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
