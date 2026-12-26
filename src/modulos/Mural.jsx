import { useRef, useState } from 'react';
import { ExternalLink, LayoutGrid, Link2, X } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { acharRef, novoVinculo, todosRefs } from '../lib/wiki.js';
import { Imagem } from '../componentes/Imagem.jsx';

const L = 190;
const A = 96;
const TELA = { w: 2000, h: 1300 };
const prender = (p) => ({ x: Math.round(Math.max(8, Math.min(TELA.w - L - 8, p.x))), y: Math.round(Math.max(8, Math.min(TELA.h - A - 8, p.y))) });
const COLUNAS = { evidencia: 0, ficha: 1, local: 2, evento: 3 };

/** Quadro de investigação: cartões arrastáveis, com um barbante para cada vínculo da wiki. */
export default function Mural() {
  const { dados, mudarDados, telaSegura } = useArquivo();
  const [arrasto, setArrasto] = useState(null);
  const [ligando, setLigando] = useState(null); // null, '' (escolher o primeiro) ou uma ref
  const inicio = useRef(null);
  const quadro = useRef(null);

  const nos = Object.entries(dados.mural).map(([ref, p]) => ({ ref, r: acharRef(dados, ref), p: arrasto?.ref === ref ? arrasto.p : p })).filter((n) => n.r);
  const pos = Object.fromEntries(nos.map((n) => [n.ref, n.p]));
  const fora = todosRefs(dados).filter((r) => !dados.mural[r.ref]);
  const fios = dados.vinculos.filter((v) => pos[v.a] && pos[v.b]);
  const guardar = (ref, p, marca) => mudarDados((d) => ({ ...d, mural: { ...d.mural, [ref]: prender(p) } }), marca);

  const colocar = (ref) => {
    const q = quadro.current;
    const n = nos.length;
    guardar(ref, { x: q.scrollLeft + 40 + (n % 4) * 36, y: q.scrollTop + 40 + (n % 6) * 40 });
  };
  const organizar = () => mudarDados((d) => {
    const conta = {};
    const mural = {};
    for (const r of todosRefs(d)) {
      const i = (conta[r.tipo] = (conta[r.tipo] ?? -1) + 1);
      mural[r.ref] = prender({ x: 40 + COLUNAS[r.tipo] * 460 + (Math.floor(i / 9) % 2) * (L + 20), y: 40 + (i % 9) * (A + 40) + (COLUNAS[r.tipo] % 2) * 60 });
    }
    return { ...d, mural };
  });
  const escolher = (ref) => {
    if (ligando === '') return setLigando(ref);
    if (ligando === ref) return setLigando('');
    mudarDados((d) => (d.vinculos.some((v) => (v.a === ligando && v.b === ref) || (v.b === ligando && v.a === ref)) ? d : { ...d, vinculos: [...d.vinculos, novoVinculo(ligando, ref)] }));
    setLigando('');
  };

  const eventos = ({ ref, p }) => ({
    onPointerDown: (e) => {
      if (e.button || e.target.closest('a,button')) return;
      if (ligando !== null) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      inicio.current = { mx: e.clientX, my: e.clientY, p };
      setArrasto({ ref, p });
    },
    onPointerMove: (e) => {
      if (arrasto?.ref !== ref) return;
      const i = inicio.current;
      setArrasto({ ref, p: prender({ x: i.p.x + e.clientX - i.mx, y: i.p.y + e.clientY - i.my }) });
    },
    onPointerUp: () => { if (arrasto?.ref === ref) { if (arrasto.p !== inicio.current.p) guardar(ref, arrasto.p); setArrasto(null); } },
    onPointerCancel: () => setArrasto(null),
    onClick: () => ligando !== null && escolher(ref),
    onKeyDown: (e) => {
      if (e.target !== e.currentTarget) return;
      const passo = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (passo) { e.preventDefault(); guardar(ref, { x: p.x + passo[0], y: p.y + passo[1] }, `mural-${ref}`); }
      if (e.key === 'Enter' && ligando !== null) escolher(ref);
    },
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select className="campo sm:!w-64" aria-label="Colocar registro no mural" value="" disabled={!fora.length} onChange={(e) => e.target.value && colocar(e.target.value)}>
          <option value="">{fora.length ? 'Colocar no mural' : 'Tudo já está no mural'}</option>
          {fora.map((r) => <option key={r.ref} value={r.ref}>{r.rotulo}: {r.nome}</option>)}
        </select>
        <button className={`btn ${ligando !== null ? 'btn-ambar' : ''}`} aria-pressed={ligando !== null} onClick={() => setLigando(ligando === null ? '' : null)}><Link2 size={16} /> {ligando !== null ? 'Parar de ligar' : 'Ligar cartões'}</button>
        <button className="btn" onClick={organizar}><LayoutGrid size={16} /> Colocar e organizar tudo</button>
        <p className="text-[13px] text-oliva">{ligando === null ? 'Arraste os cartões. Cada fio é um vínculo da wiki.' : ligando ? 'Agora escolha o segundo cartão.' : 'Escolha o primeiro cartão.'}</p>
      </div>
      <div ref={quadro} className="painel relative h-[70vh] min-h-[420px] overflow-auto">
        <div className="sem-sinal relative" style={{ width: TELA.w, height: TELA.h }}>
          <svg className="pointer-events-none absolute inset-0" width={TELA.w} height={TELA.h} aria-hidden>
            {fios.map((v) => {
              const [a, b] = [pos[v.a], pos[v.b]];
              const [x1, y1, x2, y2] = [a.x + L / 2, a.y + A / 2, b.x + L / 2, b.y + A / 2];
              return (
                <g key={v.id}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ff3b3b" strokeWidth="2" opacity="0.8" />
                  {v.rotulo && !telaSegura && <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 5} textAnchor="middle" fill="#ffb0a8" stroke="#050a06" strokeWidth="5" paintOrder="stroke" fontSize="13" fontFamily="IBM Plex Mono, monospace">{v.rotulo}</text>}
                </g>
              );
            })}
          </svg>
          {nos.map((n) => (
            <div key={n.ref} role="group" tabIndex={0} aria-label={`${n.r.rotulo}: ${n.r.nome}. Setas movem.`} {...eventos(n)}
              className={`absolute flex touch-none select-none gap-2 border bg-painel p-2 ${ligando !== null ? 'cursor-pointer' : arrasto?.ref === n.ref ? 'z-10 cursor-grabbing' : 'cursor-grab'}`}
              style={{ left: n.p.x, top: n.p.y, width: L, height: A, borderColor: ligando === n.ref ? '#ffb000' : n.r.cor, boxShadow: '0 6px 16px rgba(0,0,0,.6)' }}>
              {n.r.tipo !== 'evento' && <Imagem src={n.r.item.retrato ?? n.r.item.imagem} vhs={n.r.item.retratoVhs ?? n.r.item.imagemVhs} alt="" className="pointer-events-none h-12 w-12 shrink-0 [&_span]:hidden" />}
              <div className="flex flex-1 flex-col">
                <span className="line-clamp-2 text-[13px] font-semibold leading-tight">{n.r.nome}</span>
                <span className="mt-auto flex items-center justify-between text-[13px]" style={{ color: n.r.cor }}>
                  <span className="truncate">{n.r.rotulo}</span>
                  <span className="flex shrink-0">
                    <a className="p-1 text-oliva hover:text-fosforo" href={`#${n.r.tipo}-${n.r.id}`} aria-label={`Abrir ${n.r.nome}`}><ExternalLink size={14} /></a>
                    <button className="p-1 text-oliva hover:text-perigo" aria-label={`Tirar ${n.r.nome} do mural`} onClick={() => mudarDados((d) => { const { [n.ref]: _, ...mural } = d.mural; return { ...d, mural }; })}><X size={14} /></button>
                  </span>
                </span>
              </div>
            </div>
          ))}
          {!nos.length && <p className="sticky left-0 top-0 w-full max-w-[90vw] p-8 text-oliva">Mural vazio. Use Colocar e organizar tudo para começar.</p>}
        </div>
      </div>
    </div>
  );
}
