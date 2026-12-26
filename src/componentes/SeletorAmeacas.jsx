import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { obterSistema } from '../sistemas/index.js';
import { corElemento, faixaVD } from '../lib/modelo.js';
import { Selo } from './ui.jsx';

export function SelosAmeaca({ a }) {
  const sis = obterSistema(a.sistema);
  return (
    <>
      <Selo cor={faixaVD(sis, a.vd).cor}>VD {a.vd}</Selo>
      {a.elemento && <Selo cor={corElemento(sis, a.elemento)}>{a.elemento}</Selo>}
      {a.elementoSecundario && <Selo cor={corElemento(sis, a.elementoSecundario)}>{a.elementoSecundario}</Selo>}
    </>
  );
}

const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function SeletorAmeacas({ aoEscolher }) {
  const { ameacas, ativa, ativar } = useArquivo();
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => !ref.current?.contains(e.target) && setAberto(false);
    const esc = (e) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);

  const filtradas = ameacas.filter((a) => semAcento(`${a.nome} ${a.codigo} ${a.classificacao} ${a.elemento} VD ${a.vd}`).includes(semAcento(busca)));

  return (
    <div ref={ref} className="relative w-full lg:w-[400px]">
      <button
        className="flex min-h-[44px] w-full items-center gap-2 border border-borda bg-painel px-3 text-left hover:border-fosforo"
        onClick={() => { setAberto(!aberto); setBusca(''); }} aria-expanded={aberto} aria-label="Escolher ameaça"
      >
        <span className="flex-1 truncate font-semibold">{ativa?.nome ?? 'Nenhuma ameaça'}</span>
        {ativa && <span className="hidden gap-1 sm:flex"><SelosAmeaca a={{ ...ativa, elementoSecundario: '' }} /></span>}
        <ChevronDown size={18} className="shrink-0 text-verde" />
      </button>
      {aberto && (
        <div className="surge absolute inset-x-0 top-full z-40 mt-1 border border-fosforo/50 bg-painel shadow-2xl shadow-black">
          <div className="flex items-center gap-2 border-b border-borda px-3">
            <Search size={16} className="shrink-0 text-oliva" />
            <input
              autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar nome, código, elemento"
              aria-label="Buscar ameaça" className="min-h-[44px] w-full bg-transparent text-base outline-none placeholder:text-oliva md:text-sm"
            />
          </div>
          <ul className="max-h-[50vh] overflow-y-auto">
            {filtradas.map((a) => (
              <li key={a.id}>
                <button
                  className={`flex w-full flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2.5 text-left hover:bg-painel2 ${a.id === ativa?.id ? 'bg-painel2 text-fosforo' : ''}`}
                  onClick={() => { ativar(a.id); setAberto(false); aoEscolher?.(); }}
                >
                  <span className="w-full truncate font-semibold sm:w-auto sm:flex-1">{a.nome}</span>
                  <span className="flex gap-1"><SelosAmeaca a={{ ...a, elementoSecundario: '' }} /></span>
                </button>
              </li>
            ))}
            {!filtradas.length && <li className="p-4 text-sm text-oliva">Nenhum registro encontrado.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
