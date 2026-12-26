import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useArquivo } from './estado/ArquivoContext.jsx';
import { irPara, useRota } from './estado/useRota.js';
import { duplicar } from './lib/modelo.js';
import { REGISTROS } from './lib/wiki.js';
import BuscaGlobal from './componentes/BuscaGlobal.jsx';
import Cabecalho from './componentes/Cabecalho.jsx';
import DialogoNovo from './componentes/DialogoNovo.jsx';
import { DialogoExcluir, DialogoJSON, DialogoResetar } from './componentes/Dialogos.jsx';
import EfeitosVHS from './componentes/EfeitosVHS.jsx';
import LogTransmissao, { Entrada } from './componentes/LogTransmissao.jsx';
import { Vazio } from './componentes/ui.jsx';
import Combate from './modulos/Combate.jsx';
import Fichas from './modulos/Fichas.jsx';
import Investigacao from './modulos/Investigacao.jsx';
import Locais from './modulos/Locais.jsx';
import Painel from './modulos/Painel.jsx';

const DIALOGOS = { busca: BuscaGlobal, novo: DialogoNovo, json: DialogoJSON, resetar: DialogoResetar, excluir: DialogoExcluir };
const MODULOS = { painel: Painel, fichas: Fichas, locais: Locais, evidencias: Investigacao, pistas: Investigacao, mural: Investigacao, cronologia: Investigacao, combate: Combate };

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
  const { dados, vhs, incluir } = useArquivo();
  const rota = useRota();
  const [dialogo, setDialogo] = useState(null);
  const [logAberto, setLogAberto] = useState(false);
  const Dialogo = DIALOGOS[dialogo];
  const aberto = rota.tipo ? dados[REGISTROS[rota.tipo].chave].find((x) => x.id === rota.id) ?? null : null;
  const Modulo = MODULOS[rota.tela];

  useEffect(() => {
    const teclas = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setDialogo((d) => d ?? 'busca'); }
      if (e.key === 'Escape') setLogAberto(false);
    };
    document.addEventListener('keydown', teclas);
    return () => document.removeEventListener('keydown', teclas);
  }, []);

  const duplicarAberto = () => {
    const { chave } = REGISTROS[rota.tipo];
    const copia = duplicar(aberto, dados[chave]);
    incluir(chave, copia);
    irPara(`${rota.tipo}-${copia.id}`);
  };

  return (
    <div className={`min-h-screen ${vhs ? 'vhs' : ''}`}>
      <Cabecalho rota={rota} aberto={aberto} abrir={setDialogo} abrirLog={() => setLogAberto(true)} duplicar={duplicarAberto} />
      <div className="mx-auto grid max-w-[1600px] items-start gap-4 px-3 py-4 sm:px-5 min-[1360px]:grid-cols-[minmax(0,1fr)_330px]">
        <main>
          {rota.tipo && !aberto ? <Vazio>Este registro não existe mais. <a className="text-fosforo underline" href={`#${rota.tela}`}>Ver a lista</a></Vazio> : <Modulo rota={rota} aberto={aberto} />}
        </main>
        <div className="sticky top-4 hidden h-[calc(100vh-32px)] min-[1360px]:block"><LogTransmissao /></div>
      </div>

      {logAberto && (
        <div className="fixed inset-0 z-50 bg-black/70 min-[1360px]:hidden" onClick={(e) => e.target === e.currentTarget && setLogAberto(false)}>
          <div className="surge absolute inset-y-0 right-0 w-full max-w-[380px]"><LogTransmissao aoFechar={() => setLogAberto(false)} /></div>
        </div>
      )}
      {!logAberto && <UltimaRolagem aoAbrirLog={() => setLogAberto(true)} />}
      {Dialogo && <Dialogo aoFechar={() => setDialogo(null)} rota={rota} aberto={aberto} tela={rota.tela} />}
      {vhs && <EfeitosVHS />}
    </div>
  );
}
