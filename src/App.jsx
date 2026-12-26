import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useArquivo } from './estado/ArquivoContext.jsx';
import Cabecalho from './componentes/Cabecalho.jsx';
import EfeitosVHS from './componentes/EfeitosVHS.jsx';
import Ficha from './componentes/Ficha.jsx';
import ModoCombate from './componentes/ModoCombate.jsx';
import LogTransmissao, { Entrada } from './componentes/LogTransmissao.jsx';
import { DialogoExcluir, DialogoJSON, DialogoResetar } from './componentes/Dialogos.jsx';

const DIALOGOS = { json: DialogoJSON, resetar: DialogoResetar, excluir: DialogoExcluir };

/** Em telas sem o painel lateral, mostra a última rolagem por alguns segundos. */
function UltimaRolagem({ aoAbrirLog }) {
  const { log } = useArquivo();
  const visto = useRef(log[0]?.id);
  const [visivel, setVisivel] = useState(false);
  const id = log[0]?.id;
  useEffect(() => {
    if (!id || id === visto.current) return;
    visto.current = id;
    setVisivel(true);
    const t = setTimeout(() => setVisivel(false), 7000);
    return () => clearTimeout(t);
  }, [id]);
  if (!visivel || !log[0]) return null;
  return (
    <div role="status" className="surge fixed inset-x-3 bottom-3 z-40 border border-fosforo/60 bg-painel shadow-2xl shadow-black sm:left-auto sm:w-[380px] min-[1360px]:hidden">
      <Entrada key={id} e={log[0]} destaque />
      <div className="flex border-t border-borda">
        <button className="min-h-[38px] flex-1 text-sm text-verde" onClick={aoAbrirLog}>Ver log</button>
        <button className="w-12 border-l border-borda text-oliva" aria-label="Dispensar" onClick={() => setVisivel(false)}><X size={16} className="mx-auto" /></button>
      </div>
    </div>
  );
}

export default function App() {
  const { ativa, vhs, ativar, criar } = useArquivo();
  const [modo, setModo] = useState('consulta');
  const [dialogo, setDialogo] = useState(null);
  const [logAberto, setLogAberto] = useState(false);
  const Dialogo = DIALOGOS[dialogo];

  useEffect(() => {
    if (!logAberto) return;
    const esc = (e) => e.key === 'Escape' && setLogAberto(false);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [logAberto]);

  return (
    <div className={`min-h-screen ${vhs ? 'vhs' : ''}`}>
      <Cabecalho modo={modo} setModo={setModo} abrir={setDialogo} abrirLog={() => setLogAberto(true)} />
      <div className="mx-auto grid max-w-[1600px] items-start gap-4 px-3 py-4 sm:px-5 min-[1360px]:grid-cols-[minmax(0,1fr)_330px]">
        <main>
          {modo === 'combate' ? (
            <ModoCombate abrirFicha={(id) => { ativar(id); setModo('consulta'); }} />
          ) : ativa ? (
            <Ficha key={ativa.id} a={ativa} editando={modo === 'edicao'} />
          ) : (
            <div className="painel p-10 text-center">
              <p className="titulo mb-4">Arquivo vazio</p>
              <button className="btn btn-cheio" onClick={() => { criar(); setModo('edicao'); }}><Plus size={16} /> Nova ameaça</button>
            </div>
          )}
        </main>
        <div className="sticky top-4 hidden h-[calc(100vh-32px)] min-[1360px]:block"><LogTransmissao /></div>
      </div>

      {logAberto && (
        <div className="fixed inset-0 z-50 bg-black/70 min-[1360px]:hidden" onClick={(e) => e.target === e.currentTarget && setLogAberto(false)}>
          <div className="surge absolute inset-y-0 right-0 w-full max-w-[380px]"><LogTransmissao aoFechar={() => setLogAberto(false)} /></div>
        </div>
      )}
      {!logAberto && <UltimaRolagem aoAbrirLog={() => setLogAberto(true)} />}
      {Dialogo && <Dialogo aoFechar={() => setDialogo(null)} />}
      {vhs && <EfeitosVHS />}
    </div>
  );
}
