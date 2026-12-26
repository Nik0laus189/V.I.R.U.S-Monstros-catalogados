import { useEffect, useState } from 'react';
import { ArrowLeftRight, Copy, Eye, Pencil, Plus, RotateCcw, ScrollText, Swords, Trash2, Tv, Undo2 } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import SeletorAmeacas from './SeletorAmeacas.jsx';

function Relogio() {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <time className="tabular-nums">{agora.toLocaleDateString('pt-BR')} {agora.toLocaleTimeString('pt-BR')}</time>;
}

const MODOS = [
  { id: 'consulta', nome: 'Consulta', icone: Eye },
  { id: 'edicao', nome: 'Edição', icone: Pencil },
  { id: 'combate', nome: 'Combate', icone: Swords },
];

export default function Cabecalho({ modo, setModo, abrir, abrirLog }) {
  const { ativa, vhs, alternarVhs, criar, duplicarAmeaca, desfazer, podeDesfazer, falhaAoSalvar } = useArquivo();
  return (
    <header className="border-b border-borda bg-fundo2">
      <div className="mx-auto max-w-[1600px] px-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-0 border-b border-borda py-2 font-crt text-xl leading-tight text-verde">
          <h1 className="glitch brilho text-fosforo">
            {modo === 'combate' ? 'REGISTRO_AMEACA // EM MESA' : `REGISTRO_AMEACA // VD-${ativa?.vd ?? '---'}`}
          </h1>
          <span className="flex items-center gap-2 text-texto">
            <span className="text-perigo">REC <span className="rec">●</span></span>
            <Relogio />
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-3">
          <SeletorAmeacas aoEscolher={() => modo === 'combate' && setModo('consulta')} />
          <div className="flex flex-1 flex-wrap gap-2 lg:flex-none" role="group" aria-label="Modo de uso">
            {MODOS.map(({ id, nome, icone: Icone }) => (
              <button key={id} className={`btn min-h-[44px] flex-1 lg:flex-none ${modo === id ? 'btn-cheio' : ''}`} aria-label={id === 'combate' ? 'Modo combate' : nome} aria-pressed={modo === id} onClick={() => setModo(id)}>
                <Icone size={16} className="shrink-0" /> {nome}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn glitch" onClick={() => { criar(); setModo('edicao'); }}><Plus size={16} /> Nova ameaça</button>
            <button className="btn glitch" disabled={!ativa} onClick={() => duplicarAmeaca(ativa)}><Copy size={16} /> Duplicar</button>
            <button className="btn glitch" onClick={() => abrir('json')}><ArrowLeftRight size={16} /> Exportar/Importar</button>
            <button className="btn glitch" onClick={() => abrir('resetar')}><RotateCcw size={16} /> Resetar</button>
            <button className="btn btn-icone btn-perigo" disabled={!ativa} onClick={() => abrir('excluir')} aria-label="Excluir ameaça" title="Excluir ameaça"><Trash2 size={16} /></button>
            <button className="btn btn-icone" disabled={!podeDesfazer} onClick={desfazer} aria-label="Desfazer" title="Desfazer última alteração"><Undo2 size={16} /></button>
            <button className={`btn ${vhs ? 'border-fosforo text-fosforo' : ''}`} aria-pressed={vhs} onClick={alternarVhs}><Tv size={16} /> VHS {vhs ? 'ligado' : 'desligado'}</button>
            <button className="btn min-[1360px]:hidden" onClick={abrirLog}><ScrollText size={16} /> Log</button>
          </div>
        </div>
        {falhaAoSalvar && (
          <p role="alert" className="mb-3 border border-perigo/60 bg-perigo/10 px-3 py-2 text-sm text-perigo">
            O navegador recusou o salvamento automático (sem espaço ou bloqueado). Exporte o JSON para não perder as fichas.
          </p>
        )}
      </div>
    </header>
  );
}
