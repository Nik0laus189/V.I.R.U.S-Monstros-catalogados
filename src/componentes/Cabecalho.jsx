import { useEffect, useState } from 'react';
import { ArrowLeftRight, Copy, Ellipsis, Eye, EyeOff, FolderSearch, Ghost, LayoutDashboard, MapPin, Pencil, Plus, RotateCcw, ScrollText, Search, Swords, Trash2, Tv, Undo2 } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { SISTEMAS } from '../sistemas/index.js';
import SeletorRegistros from './SeletorRegistros.jsx';

function Relogio() {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <time className="tabular-nums">{agora.toLocaleDateString('pt-BR')} {agora.toLocaleTimeString('pt-BR')}</time>;
}

const MODULOS = [
  { rota: 'painel', nome: 'Painel', curto: 'Painel', icone: LayoutDashboard, telas: ['painel'] },
  { rota: 'fichas', nome: 'Fichas e ameaças', curto: 'Fichas', icone: Ghost, telas: ['fichas'] },
  { rota: 'locais', nome: 'Locais e relatórios', curto: 'Locais', icone: MapPin, telas: ['locais'] },
  { rota: 'evidencias', nome: 'Evidências e cronologia', curto: 'Caso', icone: FolderSearch, telas: ['evidencias', 'cronologia', 'pistas', 'mural'] },
  { rota: 'combate', nome: 'Modo combate', curto: 'Combate', icone: Swords, telas: ['combate'] },
];

function selo(rota, aberto) {
  if (rota.tipo === 'ficha' && aberto) {
    if (aberto.tipo === 'ameaca') return `REGISTRO_AMEACA // VD-${aberto.vd}`;
    if (aberto.tipo === 'agente') return `REGISTRO_AGENTE // NEX-${aberto.agente.nex}`;
    return `REGISTRO_${aberto.tipo === 'faccao' ? 'FACCAO' : 'NPC'} // ${(aberto.codigo || 'SEM CODIGO').toUpperCase()}`;
  }
  if (rota.tipo && aberto) return `WIKI_ARQUIVO // ${(aberto.codigo || rota.tipo).toUpperCase()}`;
  return { painel: 'CENTRAL_DO_MESTRE // PAINEL', fichas: 'REGISTRO_GERAL // FICHAS', locais: 'WIKI_ARQUIVO // LOCAIS', evidencias: 'WIKI_ARQUIVO // EVIDENCIAS', cronologia: 'WIKI_ARQUIVO // CRONOLOGIA', pistas: 'WIKI_ARQUIVO // PISTAS', mural: 'WIKI_ARQUIVO // MURAL', combate: 'REGISTRO_AMEACA // EM MESA' }[rota.tela];
}

export default function Cabecalho({ rota, aberto, abrir, abrirLog, duplicar }) {
  const { vhs, alternarVhs, telaSegura, alternarTelaSegura, desfazer, podeDesfazer, falhaAoSalvar, editando, setEditando } = useArquivo();
  const [mais, setMais] = useState(false);
  const [sistema, setSistema] = useState(Object.keys(SISTEMAS)[0]);
  const modulo = MODULOS.find((m) => m.telas.includes(rota.tela));

  return (
    <header className="border-b border-borda bg-fundo2">
      <div className="mx-auto max-w-[1600px] px-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-6 py-2 font-crt text-xl leading-tight text-verde">
          <h1 className="glitch brilho text-fosforo">{selo(rota, aberto)}</h1>
          <span className="flex flex-wrap items-center gap-x-4 text-texto">
            <select className="cursor-pointer bg-transparent text-verde outline-none hover:text-fosforo" aria-label="Sistema de RPG" value={sistema} onChange={(e) => setSistema(e.target.value)}>
              {Object.values(SISTEMAS).map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
            <span className="flex items-center gap-2"><span className="text-perigo">REC <span className="rec">●</span></span><Relogio /></span>
          </span>
        </div>

        <nav aria-label="Módulos" className="grid grid-cols-5 border border-borda">
          {MODULOS.map(({ rota: r, nome, curto, icone: Icone }) => {
            const ativo = modulo?.rota === r;
            return (
              <a key={r} href={`#${r}`} aria-current={ativo ? 'page' : undefined} aria-label={nome}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-x-2 border-b-2 border-r border-r-borda px-1 text-center text-[13px] font-semibold leading-tight last:border-r-0 md:flex-row md:text-sm ${ativo ? 'border-b-fosforo bg-painel2 text-fosforo' : 'border-b-transparent text-oliva hover:bg-painel hover:text-texto'}`}>
                <Icone size={18} className="shrink-0" aria-hidden /><span className="hidden md:inline">{nome}</span><span className="md:hidden">{curto}</span>
              </a>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center gap-2 py-3">
          <SeletorRegistros ativa={rota.tipo === 'ficha' ? aberto : null} />
          <button className="btn min-h-[44px] flex-1 md:flex-none" onClick={() => abrir('busca')} title="Atalho: Ctrl+K"><Search size={16} /> Buscar<span className="hidden font-normal text-oliva lg:inline">Ctrl K</span></button>
          <div className="flex w-full max-md:order-last md:w-auto" role="group" aria-label="Modo de uso">
            {[[false, 'Consulta', Eye], [true, 'Edição', Pencil]].map(([v, nome, Icone]) => (
              <button key={nome} className={`btn min-h-[44px] flex-1 px-2.5 ${editando === v ? 'btn-cheio' : ''}`} aria-pressed={editando === v} onClick={() => setEditando(v)}><Icone size={16} className="shrink-0" /> {nome}</button>
            ))}
          </div>
          <button className="btn glitch min-h-[44px] flex-1 whitespace-nowrap border-fosforo text-fosforo md:flex-none" onClick={() => abrir('novo')}><Plus size={16} className="shrink-0" /> Novo registro</button>
          <button className="btn btn-icone min-h-[44px] !w-11 lg:hidden" aria-expanded={mais} aria-label="Mais ações" onClick={() => setMais(!mais)}><Ellipsis size={18} /></button>
          <div className={`${mais ? 'flex' : 'hidden'} order-last w-full flex-wrap gap-2 lg:order-none lg:flex lg:w-auto`}>
            <button className="btn glitch" disabled={!aberto} title={aberto ? undefined : 'Abra um registro primeiro'} onClick={duplicar}><Copy size={16} /> Duplicar</button>
            <button className="btn glitch" onClick={() => abrir('json')}><ArrowLeftRight size={16} /> Exportar/Importar</button>
            <button className="btn glitch" disabled={!podeDesfazer} onClick={desfazer}><Undo2 size={16} /> Desfazer</button>
            <button className="btn glitch" onClick={() => abrir('resetar')}><RotateCcw size={16} /> Resetar</button>
            <button className="btn btn-icone btn-perigo" disabled={!aberto} onClick={() => abrir('excluir')} aria-label="Excluir registro aberto" title="Excluir registro aberto"><Trash2 size={16} /></button>
            <button className={`btn ${telaSegura ? 'btn-ambar' : ''}`} aria-pressed={telaSegura} onClick={alternarTelaSegura} title="Esconde enigmas, segredos, pistas e notas para mostrar a tela aos jogadores"><EyeOff size={16} /> Tela segura</button>
            <button className={`btn ${vhs ? 'border-fosforo text-fosforo' : ''}`} aria-pressed={vhs} onClick={alternarVhs}><Tv size={16} /> Modo VHS</button>
            <button className="btn min-[1360px]:hidden" onClick={abrirLog}><ScrollText size={16} /> Log</button>
          </div>
        </div>
        {telaSegura && <p className="mb-3 border border-ambar/60 bg-ambar/10 px-3 py-2 text-sm text-ambar">Tela segura ligada: enigmas, segredos, pistas e notas do mestre estão escondidos. PV, Defesa e nomes continuam visíveis.</p>}
        {falhaAoSalvar && (
          <p role="alert" className="mb-3 border border-perigo/60 bg-perigo/10 px-3 py-2 text-sm text-perigo">
            O navegador recusou o salvamento automático (sem espaço ou bloqueado). Exporte o JSON agora e remova algumas imagens.
          </p>
        )}
      </div>
    </header>
  );
}
