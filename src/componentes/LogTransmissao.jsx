import { useState } from 'react';
import { Dices, Minus, Plus, Radio, Skull, Trash2, X } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { rolarLivre } from '../lib/dados.js';

const CORES = { critico: '#ffb000', falha: '#ff3b3b', alerta: '#ffb000' };

export function Entrada({ e, destaque }) {
  const { rolar, ameacas } = useArquivo();
  const cor = CORES[e.destaque] ?? (e.tipo === 'erro' || e.tipo === 'sofrido' ? '#ff3b3b' : '#39ff14');
  const alvo = e.seguinte && ameacas.find((a) => a.id === e.seguinte.ameacaId);
  return (
    <div className={`border-l-2 py-2 pl-3 pr-2 ${destaque ? 'bg-painel2' : ''}`} style={{ borderColor: cor }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] text-oliva">{e.hora}{e.ameaca && ` ${e.ameaca}`}</p>
          <p className="font-semibold leading-snug">{e.titulo}{e.formula && <span className="font-normal text-oliva"> {e.formula}</span>}</p>
        </div>
        {e.total !== undefined && <span className="font-crt text-4xl leading-none" style={{ color: cor }}>{e.total}</span>}
      </div>
      {e.partes?.map((p, i) => (
        <p key={i} className="break-words text-[13px] text-texto/80">{e.partes.length > 1 || p.tipo ? <b className="text-verde">{p.total} {p.tipo} </b> : null}{p.texto}</p>
      ))}
      {e.detalhe && <p className="break-words text-[13px] text-texto/80">{e.detalhe}</p>}
      {(e.destaque === 'critico' || e.destaque === 'falha') && (
        <p className="flex items-center gap-1 font-crt text-xl leading-tight" style={{ color: cor }}>{e.destaque === 'critico' ? <><Skull size={16} /> {e.tipo === 'teste' ? '20 natural' : 'Crítico'}</> : '1 natural'}</p>
      )}
      {alvo && (
        <button className={`btn mt-1 min-h-[32px] ${e.seguinte.critico ? 'btn-ambar' : ''}`} onClick={() => rolar.dano(alvo, e.seguinte.acao, e.seguinte.critico)}>
          <Dices size={14} /> Rolar dano{e.seguinte.critico ? ' crítico' : ''}
        </button>
      )}
    </div>
  );
}

function RoladorLivre() {
  const { registrar, modDados, setModDados } = useArquivo();
  const [texto, setTexto] = useState('');
  const [d20Teste, setD20Teste] = useState(true);
  const [erro, setErro] = useState('');
  const rolar = (t) => {
    const r = rolarLivre(t, d20Teste, modDados);
    if (!r) return setErro('Use o formato NdM+X, como 4d6+3.');
    setErro('');
    if (r.tipo === 'teste') {
      registrar({ tipo: 'teste', titulo: 'Rolagem livre', formula: r.formula, total: r.total, detalhe: `[${r.dados.join(', ')}] fica ${r.natural}`, destaque: r.natural === 20 ? 'critico' : r.natural === 1 ? 'falha' : null });
    } else registrar({ tipo: 'livre', titulo: 'Rolagem livre', formula: t, total: r.total, partes: r.partes });
  };
  return (
    <div className="space-y-2 border-b border-borda p-3">
      <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); rolar(texto); }}>
        <input className="campo" placeholder="NdM+X" aria-label="Rolagem livre" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button className="btn btn-cheio" disabled={!texto.trim()}>Rolar</button>
      </form>
      {erro && <p role="alert" className="text-[13px] text-perigo">{erro}</p>}
      <div className="grid grid-cols-6 gap-1">
        {[4, 6, 8, 10, 12, 20].map((f) => <button key={f} className="btn min-h-[34px] px-0 font-normal" onClick={() => rolar(`1d${f}`)}>d{f}</button>)}
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-[13px]">
        <input type="checkbox" checked={d20Teste} onChange={(e) => setD20Teste(e.target.checked)} /> Vários d20 contam só o maior
      </label>
      <div className={`flex items-center justify-between gap-2 text-[13px] ${modDados ? 'text-ambar' : ''}`}>
        <span title="Vale para todos os testes até você zerar">Dados extras em testes</span>
        <span className="flex items-center gap-1">
          <button className="btn btn-icone min-h-[32px] !w-8" aria-label="Menos um dado" onClick={() => setModDados(Math.max(-5, modDados - 1))}><Minus size={14} /></button>
          <button className="w-12 text-center font-crt text-2xl leading-none" title="Zerar" aria-label={`Dados extras: ${modDados}. Zerar`} onClick={() => setModDados(0)}>{modDados > 0 ? `+${modDados}` : modDados < 0 ? `−${-modDados}` : 0}</button>
          <button className="btn btn-icone min-h-[32px] !w-8" aria-label="Mais um dado" onClick={() => setModDados(Math.min(5, modDados + 1))}><Plus size={14} /></button>
        </span>
      </div>
    </div>
  );
}

export default function LogTransmissao({ aoFechar }) {
  const { log, limparLog } = useArquivo();
  return (
    <aside className="painel flex h-full flex-col" aria-label="Log de transmissão">
      <div className="flex items-center justify-between gap-2 border-b border-borda px-3 py-2">
        <h2 className="titulo glitch flex items-center gap-2"><Radio size={18} aria-hidden /> LOG DE TRANSMISSÃO</h2>
        <span className="flex gap-1">
          <button className="btn btn-icone min-h-[34px]" disabled={!log.length} onClick={limparLog} aria-label="Limpar log" title="Limpar log"><Trash2 size={16} /></button>
          {aoFechar && <button className="btn btn-icone min-h-[34px]" onClick={aoFechar} aria-label="Fechar log"><X size={16} /></button>}
        </span>
      </div>
      <RoladorLivre />
      <div className="flex-1 space-y-1 overflow-y-auto p-2" aria-live="polite">
        {log.map((e, i) => <Entrada key={e.id} e={e} destaque={i === 0} />)}
        {!log.length && <p className="p-4 text-center text-sm text-oliva">Sem transmissões. Role um ataque ou atributo para começar.</p>}
      </div>
    </aside>
  );
}
