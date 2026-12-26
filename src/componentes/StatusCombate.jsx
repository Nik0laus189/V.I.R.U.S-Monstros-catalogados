import { useState } from 'react';
import { ArrowRight, HeartPulse, Plus, Shield, Trash2 } from 'lucide-react';
import { calcularDano, definirPV, derivar, mudarFase, mudarRecurso, novaFase } from '../lib/modelo.js';
import { sinal } from '../lib/dados.js';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { Area, EntradaNumero, Numero, Painel, Selo, Texto } from './ui.jsx';

export function BarraPV({ a }) {
  const { atualizar } = useArquivo();
  const { fase, machucado, enigmaAtivo } = derivar(a);
  const [rascunho, setRascunho] = useState(null);
  const pct = (fase.pvAtual / fase.pvMax) * 100;
  const cor = pct <= 25 ? '#ff3b3b' : enigmaAtivo ? '#ffb000' : '#39ff14';
  const pv = (fn) => atualizar(a.id, (x) => definirPV(x, fn(x.fases[x.faseAtual])));

  // Aceita valor direto (90) ou relativo (-12, +8).
  const confirmar = () => {
    const t = (rascunho ?? '').replace(/[−–]/g, '-').trim();
    if (/^[+-]\d+$/.test(t)) pv((f) => f.pvAtual + Number(t));
    else if (/^\d+$/.test(t) && Number(t) !== fase.pvAtual) pv(() => Number(t));
    setRascunho(null);
  };

  return (
    <div>
      <div className="mb-1 flex items-end justify-between gap-2">
        <label className="flex items-baseline gap-1">
          <span className="sr-only">PV atuais. Digite um valor, ou −12 e +8 para somar</span>
          <input
            className="border-b border-dashed border-borda bg-transparent font-crt text-4xl leading-none outline-none focus:border-fosforo"
            style={{ color: cor, width: `${Math.max(3, String(rascunho ?? fase.pvAtual).length) + 0.3}ch` }} value={rascunho ?? fase.pvAtual} title="Digite 90, −12 ou +8"
            onFocus={(e) => e.target.select()} onChange={(e) => setRascunho(e.target.value)} onBlur={confirmar}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <span className="font-crt text-2xl leading-none text-oliva">/ {fase.pvMax} PV</span>
        </label>
        {fase.pvAtual === 0 ? <Selo cor="#ff3b3b">0 PV</Selo> : machucado && <Selo cor="#ffb000">Machucado</Selo>}
      </div>
      <div className="h-4 border border-borda bg-fundo p-[2px]" role="meter" aria-label="Pontos de vida" aria-valuemin={0} aria-valuemax={fase.pvMax} aria-valuenow={fase.pvAtual}>
        <div className="h-full transition-[width] duration-200" style={{ width: `${pct}%`, background: `repeating-linear-gradient(90deg, ${cor} 0 6px, ${cor}99 6px 8px)` }} />
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {[-1, -5, -15, 5].map((n) => (
          <button key={n} className={`btn px-0 ${n < 0 ? 'btn-perigo' : ''}`} onClick={() => pv((f) => f.pvAtual + n)} aria-label={`${n < 0 ? 'Tirar' : 'Curar'} ${Math.abs(n)} PV`}>{sinal(n)}</button>
        ))}
        <button className="btn px-0" onClick={() => pv((f) => f.pvMax)}>MAX</button>
      </div>
    </div>
  );
}

/** Sanidade, PE e outros recursos de agentes. */
export function RecursosAgente({ a, editando }) {
  const { atualizar } = useArquivo();
  const { sis } = derivar(a);
  if (a.tipo !== 'agente') return null;
  return (
    <div className="space-y-2">
      {sis.recursosAgente.map(({ id, nome, cor }) => {
        const r = a.agente.recursos[id];
        const set = (m, marca) => atualizar(a.id, (x) => mudarRecurso(x, id, typeof m === 'function' ? m(x.agente.recursos[id]) : m), marca);
        return (
          <div key={id}>
            <div className="flex items-center gap-1.5">
              <span className="flex-1 text-sm" style={{ color: cor }}>{nome}</span>
              {[-5, -1, 1].map((n) => <button key={n} className="btn min-h-[34px] w-9 px-0" aria-label={`${nome} ${sinal(n)}`} onClick={() => set((y) => ({ atual: y.atual + n }))}>{sinal(n)}</button>)}
              <EntradaNumero className="!w-14 text-center" min={0} max={999} valor={r.atual} aoMudar={(v) => set({ atual: v }, `${id}-atual`)} aria-label={`${nome} atual`} />
              <span className="text-oliva">/</span>
              {editando ? <EntradaNumero className="!w-14 text-center" min={0} max={999} valor={r.max} aoMudar={(v) => set((y) => ({ max: v, atual: y.atual >= y.max ? v : y.atual }), `${id}-max`)} aria-label={`${nome} máximo`} />
                : <span className="w-8 font-crt text-2xl leading-none text-oliva">{r.max}</span>}
            </div>
            <div className="mt-1 h-2 border border-borda bg-fundo p-px"><div className="h-full" style={{ width: `${r.max ? (r.atual / r.max) * 100 : 0}%`, background: cor }} /></div>
          </div>
        );
      })}
    </div>
  );
}

export function AplicarDano({ a }) {
  const { atualizar, registrar } = useArquivo();
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('');
  const { sis } = derivar(a);
  const n = Number(valor);
  const previa = valor && calcularDano(a, n, tipo);
  const aplicar = (e) => {
    e.preventDefault();
    if (!n) return;
    const { final, motivo } = calcularDano(a, n, tipo);
    atualizar(a.id, (x) => definirPV(x, x.fases[x.faseAtual].pvAtual - final));
    registrar({ tipo: 'sofrido', ameaca: a.nome, titulo: `Sofreu dano${tipo ? ` de ${tipo}` : ''}`, formula: `${n} recebido`, total: final, detalhe: motivo });
    setValor('');
  };
  return (
    <form onSubmit={aplicar}>
      <div className="flex gap-1.5">
        <input className="campo !w-[76px]" inputMode="numeric" placeholder="Dano" aria-label="Dano recebido" value={valor} onChange={(e) => /^\d{0,5}$/.test(e.target.value) && setValor(e.target.value)} />
        <select className="campo flex-1" aria-label="Tipo do dano recebido" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Sem tipo</option>
          {sis.tiposDeDano.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button className="btn btn-perigo" disabled={!n}>Aplicar</button>
      </div>
      {previa && (previa.motivo || previa.final !== n) && <p className="mt-1 text-[13px] text-ambar">Perde {previa.final} PV: {previa.motivo}.</p>}
    </form>
  );
}

export function SeletorFase({ a, compacto }) {
  const { atualizar, registrar, telaSegura } = useArquivo();
  const { fase, proximaFase } = derivar(a);
  if (a.fases.length < 2) return null;
  const ir = (i) => {
    if (i === a.faseAtual) return;
    atualizar(a.id, { faseAtual: i });
    registrar({ tipo: 'aviso', ameaca: a.nome, titulo: a.fases[i].nome, detalhe: a.fases[i].descricao, destaque: 'alerta' });
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Fase atual">
        {a.fases.map((f, i) => (
          <button key={f.id} aria-pressed={i === a.faseAtual} onClick={() => ir(i)}
            className={`btn min-h-[34px] flex-1 px-2 ${i === a.faseAtual ? (i ? 'border-ambar bg-ambar/10 text-ambar' : 'border-fosforo text-fosforo') : 'font-normal'}`}>{f.nome}</button>
        ))}
      </div>
      {!compacto && !telaSegura && fase.descricao && <p className="text-[13px] text-oliva">{fase.descricao}</p>}
      {fase.pvAtual === 0 && proximaFase && (
        <button className="btn surge min-h-[44px] w-full border-ambar bg-ambar text-fundo hover:!text-fundo" onClick={() => ir(a.faseAtual + 1)}>
          Iniciar {proximaFase.nome} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

export function Defesa({ a }) {
  const { defesa, parcelas } = derivar(a);
  return (
    <div className="flex items-center gap-3 border border-borda bg-fundo2 px-3 py-2">
      <Shield size={20} className="shrink-0 text-verde" aria-hidden />
      <div>
        <p className="font-crt text-3xl leading-none text-texto">{defesa} <span className="text-xl text-oliva">Defesa</span></p>
        {parcelas.length > 1 && <p className="text-[13px] text-oliva">{parcelas.map(([n, v]) => (n === 'base' ? `${v} base` : `${sinal(v)} ${n}`)).join(', ')}</p>}
      </div>
    </div>
  );
}

function EditorFases({ a, mudar }) {
  return (
    <div className="mt-4 space-y-3 border-t border-borda pt-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Fases e estágios</h3>
        <button className="btn" onClick={() => mudar((x) => ({ ...x, fases: [...x.fases, novaFase(`Fase ${x.fases.length + 1}`, x.fases.at(-1).pvMax)] }))}><Plus size={16} /> Fase</button>
      </div>
      {a.fases.map((f) => {
        const set = (m, marca) => mudar((x) => mudarFase(x, f.id, m), marca && `${f.id}:${marca}`);
        return (
          <div key={f.id} className="grid grid-cols-2 gap-2 border border-borda bg-fundo2 p-2">
            <div className="col-span-2 flex items-end gap-2">
              <Texto rotulo="Nome" className="flex-1" valor={f.nome} aoMudar={(v) => set({ nome: v }, 'nome')} />
              {a.fases.length > 1 && (
                <button className="btn btn-icone btn-perigo" aria-label={`Remover ${f.nome}`}
                  onClick={() => mudar((x) => {
                    const atual = x.fases[x.faseAtual].id;
                    const fases = x.fases.filter((y) => y.id !== f.id);
                    const solta = (y) => (y.fase === f.id ? { ...y, fase: '' } : y);
                    return { ...x, fases, faseAtual: Math.max(0, fases.findIndex((y) => y.id === atual)), acoes: x.acoes.map(solta), habilidades: x.habilidades.map(solta) };
                  })}><Trash2 size={16} /></button>
              )}
            </div>
            <Numero rotulo="PV máximos" min={1} max={99999} valor={f.pvMax}
              aoMudar={(v) => set({ pvMax: v, pvAtual: f.pvAtual >= f.pvMax ? v : Math.min(f.pvAtual, v) }, 'pv')} />
            <Numero rotulo="Bônus na Defesa" min={-99} max={99} valor={f.defesaBonus} aoMudar={(v) => set({ defesaBonus: v }, 'def')} />
            <Area rotulo="Descrição" linhas={2} className="col-span-2" valor={f.descricao} aoMudar={(v) => set({ descricao: v }, 'desc')} />
          </div>
        );
      })}
    </div>
  );
}

export default function StatusCombate({ a, editando, mudar }) {
  return (
    <Painel titulo="Status de combate" icone={HeartPulse}>
      <div className="space-y-3">
        <SeletorFase a={a} />
        <BarraPV a={a} />
        <AplicarDano a={a} />
        <RecursosAgente a={a} editando={editando} />
        <Defesa a={a} />
        {editando ? (
          <div className="grid grid-cols-2 gap-3">
            <Numero rotulo="Defesa base" min={0} max={999} valor={a.defesa} aoMudar={(v) => mudar({ defesa: v }, 'defesa')} />
            <Numero rotulo="Bônus de condição" min={-99} max={99} valor={a.defesaBonus} aoMudar={(v) => mudar({ defesaBonus: v }, 'defesaBonus')} />
          </div>
        ) : (
          <label className="flex items-center justify-between gap-3 text-sm text-oliva">
            Bônus temporário na Defesa
            <EntradaNumero className="!w-[76px] text-center" min={-99} max={99} valor={a.defesaBonus} aoMudar={(v) => mudar({ defesaBonus: v }, 'defesaBonus')} />
          </label>
        )}
      </div>
      {editando && <EditorFases a={a} mudar={mudar} />}
    </Painel>
  );
}
