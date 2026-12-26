import { useState } from 'react';
import { Brain, FastForward, FileText, LockKeyhole, LockKeyholeOpen, SkipForward, Swords, X } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { derivar } from '../lib/modelo.js';
import { SelosAmeaca } from '../componentes/SelosAmeaca.jsx';
import { Retrato } from '../componentes/Identidade.jsx';
import { useAlternarEnigma } from '../componentes/Enigma.jsx';
import { AplicarDano, BarraPV, RecursosAgente, SeletorFase } from '../componentes/StatusCombate.jsx';
import { BotoesAtributo } from '../componentes/Atributos.jsx';
import { BotoesAcao } from '../componentes/abas/AbaAcoes.jsx';
import { textoPericia } from '../componentes/abas/AbaResistencias.jsx';
import { AdicionarCondicao, CondicoesAtivas } from '../componentes/Condicoes.jsx';
import { rolarPresenca } from '../componentes/Presenca.jsx';
import { EntradaNumero, Vazio } from '../componentes/ui.jsx';

function CartaoCombate({ a, vez }) {
  const { atualizar, rolar, telaSegura } = useArquivo();
  const alternarEnigma = useAlternarEnigma(a);
  const mudar = (m, marca) => atualizar(a.id, m, marca);
  const { sis, defesa, resistencias, enigmaAtivo, imuneTotal, acoes, fase } = derivar(a);
  const grupo = (teste) => sis.tiposDeDano.filter((t) => teste(resistencias[t]));
  const rds = {};
  grupo((r) => r.estado !== 'imune' && r.rd > 0).forEach((t) => { (rds[resistencias[t].rd] ??= []).push(t); });
  const linhas = [
    ...Object.entries(rds).sort((x, y) => y[0] - x[0]).map(([n, t]) => [`RD ${n}`, t.join(', '), 'text-verde']),
    ['Imune', imuneTotal ? 'todo dano (Enigma ativo)' : grupo((r) => r.estado === 'imune').join(', '), 'text-ambar'],
    ['Vulnerável', grupo((r) => r.estado === 'vulneravel').join(', '), 'text-perigo'],
  ].filter(([, t]) => t);

  const iniciativa = () => {
    const p = a.pericias.find((x) => x.nome === 'Iniciativa') ?? { nome: 'Iniciativa', atributo: sis.pericias.Iniciativa ?? sis.atributos[0].id, bonus: 0, dados: '' };
    mudar({ iniciativa: rolar.pericia(a, p).total });
  };

  return (
    <article className={`painel space-y-3 p-3 ${fase.pvAtual === 0 ? 'opacity-75' : ''}`} style={vez ? { borderColor: '#39ff14', boxShadow: '0 0 0 1px #39ff14, 0 0 24px rgba(57,255,20,.2)' } : enigmaAtivo ? { borderColor: '#ffb000aa' } : undefined}>
      {vez && <p className="bg-fosforo px-2 text-center font-crt text-xl leading-snug text-fundo">VEZ DE AGIR</p>}
      <div className="flex gap-3">
        <Retrato a={a} className="w-16 shrink-0 self-start" />
        <div className="flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="glitch font-crt text-2xl leading-none text-fosforo">{a.nome}</h2>
            <span className="flex shrink-0 gap-1">
              <button className="btn btn-icone min-h-[32px] !w-8" title="Abrir ficha" aria-label={`Abrir ficha de ${a.nome}`} onClick={() => irPara(`ficha-${a.id}`)}><FileText size={16} /></button>
              <button className="btn btn-icone min-h-[32px] !w-8" title="Tirar da mesa" aria-label={`Tirar ${a.nome} da mesa`} onClick={() => mudar({ emMesa: false })}><X size={16} /></button>
            </span>
          </div>
          <div className="flex flex-wrap gap-1"><SelosAmeaca a={a} /></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <p className="border border-borda bg-fundo2 px-2 py-1"><span className="text-oliva">Defesa</span> <span className="font-crt text-2xl leading-none">{defesa}</span></p>
        <div className="flex items-center gap-1 border border-borda bg-fundo2 pl-2">
          <button className="flex-1 text-left text-verde hover:text-fosforo" onClick={iniciativa} title="Rolar iniciativa">Iniciativa</button>
          <EntradaNumero className="!w-14 border-0 text-center" min={-99} max={999} valor={a.iniciativa ?? ''} aoMudar={(v) => mudar({ iniciativa: v }, 'ini')} aria-label="Valor da iniciativa" />
        </div>
      </div>

      <SeletorFase a={a} compacto />
      <BarraPV a={a} />
      <AplicarDano a={a} />
      <RecursosAgente a={a} />

      {a.enigma.existe && !telaSegura && (
        <button className={`btn w-full ${enigmaAtivo ? 'btn-ambar' : 'border-fosforo text-fosforo'}`} aria-pressed={a.enigma.resolvido} title={a.enigma.texto} onClick={alternarEnigma}>
          {enigmaAtivo ? <LockKeyhole size={16} /> : <LockKeyholeOpen size={16} />} Enigma: {enigmaAtivo ? 'ATIVO / IMUNE' : 'RESOLVIDO / VULNERÁVEL'}
        </button>
      )}
      {a.presenca.existe && (
        <button className="btn w-full font-normal" onClick={() => rolarPresenca(rolar, a)}><Brain size={16} /> Presença DT {a.presenca.dt}, {a.presenca.dano}, imune NEX {a.presenca.nexImune}%+</button>
      )}

      <div className="space-y-2"><CondicoesAtivas a={a} mudar={mudar} compacta /><AdicionarCondicao a={a} mudar={mudar} /></div>

      {linhas.length > 0 && (
        <dl className="space-y-0.5 text-[13px]">
          {linhas.map(([n, t, c]) => <div key={n} className="flex gap-2"><dt className={`shrink-0 font-semibold ${c}`}>{n}</dt><dd>{t}</dd></div>)}
        </dl>
      )}

      <ul className="space-y-2">
        {acoes.map((x) => (
          <li key={x.id} className="border-t border-borda pt-2">
            <p className="mb-1 text-sm"><b>{x.nome}</b> <span className="text-oliva">{x.tipo}{x.alcance && `, ${x.alcance}`}{x.dano && `, ${x.dano}`}</span></p>
            {x.efeito && <p className="mb-1 text-[13px]">{x.efeito}</p>}
            <BotoesAcao a={a} acao={x} />
          </li>
        ))}
      </ul>

      <BotoesAtributo a={a} compacto />
      {a.pericias.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {a.pericias.map((p) => <button key={p.id} className="btn min-h-[34px] px-2 font-normal" onClick={() => rolar.pericia(a, p)}>{p.nome} <span className="text-fosforo">{textoPericia(sis, a, p)}</span></button>)}
        </div>
      )}
    </article>
  );
}

export default function Combate() {
  const { dados, fichas, mudarDados, atualizar, registrar } = useArquivo();
  const [porIniciativa, setPorIniciativa] = useState(true);
  const { rodada, turno } = dados.combate;
  const emMesa = fichas.filter((a) => a.emMesa && !a.modoRapido);
  const fora = fichas.filter((a) => !a.emMesa && !a.modoRapido);
  if (porIniciativa) emMesa.sort((x, y) => (y.iniciativa ?? -999) - (x.iniciativa ?? -999));
  const vezDe = emMesa.findIndex((a) => a.id === turno);

  const virarRodada = () => {
    const fim = emMesa.flatMap((a) => a.condicoes.filter((c) => c.rodadas === 1).map((c) => `${a.nome}: ${c.nome}`));
    mudarDados((d) => ({
      ...d, combate: { rodada: d.combate.rodada + 1, turno: emMesa[0]?.id ?? '' },
      fichas: d.fichas.map((a) => (!a.emMesa ? a : { ...a, condicoes: a.condicoes.filter((c) => c.rodadas !== 1).map((c) => (c.rodadas > 1 ? { ...c, rodadas: c.rodadas - 1 } : c)) })),
    }));
    registrar({ tipo: 'aviso', titulo: `Rodada ${rodada + 1}`, detalhe: fim.length ? `Terminou: ${fim.join('; ')}` : '' });
  };
  const proximoTurno = () => {
    if (vezDe >= 0 && vezDe === emMesa.length - 1) return virarRodada();
    mudarDados((d) => ({ ...d, combate: { ...d.combate, turno: emMesa[vezDe + 1].id } }));
  };
  const zerar = () => mudarDados((d) => ({ ...d, combate: { rodada: 1, turno: '' }, fichas: d.fichas.map((a) => (a.iniciativa === null ? a : { ...a, iniciativa: null })) }));

  return (
    <div className="space-y-4">
      <div className="painel flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
        <p className="titulo flex items-center gap-2"><Swords size={18} /> Rodada {rodada}</p>
        <button className="btn btn-cheio" disabled={!emMesa.length} onClick={proximoTurno}><SkipForward size={16} /> Próximo turno</button>
        <button className="btn" onClick={virarRodada}><FastForward size={16} /> Próxima rodada</button>
        <button className="btn" onClick={zerar}>Zerar rodadas e iniciativa</button>
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={porIniciativa} onChange={(e) => setPorIniciativa(e.target.checked)} /> Ordenar por iniciativa</label>
        <select className="campo sm:!w-60" aria-label="Colocar ficha na mesa" value="" disabled={!fora.length} onChange={(e) => e.target.value && atualizar(e.target.value, { emMesa: true })}>
          <option value="">{fora.length ? 'Colocar ficha na mesa' : 'Todas estão na mesa'}</option>
          {fora.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
      </div>
      {emMesa.length ? (
        <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr))]">
          {emMesa.map((a) => <CartaoCombate key={a.id} a={a} vez={a.id === turno} />)}
        </div>
      ) : <Vazio>Nenhuma ficha na mesa. Escolha uma no menu acima. NPCs em ficha rápida precisam ser promovidos antes.</Vazio>}
    </div>
  );
}
