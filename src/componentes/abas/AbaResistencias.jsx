import { useState } from 'react';
import { Dices, Plus, Search, Trash2 } from 'lucide-react';
import { derivar, novaPericia } from '../../lib/modelo.js';
import { sinal } from '../../lib/dados.js';
import { useArquivo } from '../../estado/ArquivoContext.jsx';
import { EntradaNumero, Texto, Vazio } from '../ui.jsx';
import { editorDeLista } from './AbaAcoes.jsx';

const ESTILOS = {
  imune: 'border-ambar/70 bg-ambar/10 text-ambar',
  vulneravel: 'border-perigo/70 bg-perigo/10 text-perigo',
  rd: 'border-fosforo/50 bg-painel2 text-fosforo',
  normal: 'border-borda bg-fundo2 text-oliva',
};

function GradeRD({ a, editando, mudar }) {
  const { sis, resistencias, ajuste, imuneTotal } = derivar(a);
  const fonte = (t) => (editando ? { rd: 0, estado: 'normal', ...a.resistencias[t] } : resistencias[t]);
  const set = (t, m, marca) => mudar((x) => ({ ...x, resistencias: { ...x.resistencias, [t]: { rd: 0, estado: 'normal', ...x.resistencias[t], ...m } } }), marca);
  return (
    <section>
      <h3 className="mb-2 font-crt text-xl leading-none text-verde">Resistência a dano</h3>
      {ajuste && <p className="mb-2 text-sm text-ambar">{editando ? 'Valores originais. O Enigma resolvido está alterando a consulta.' : 'Valores alterados pelo Enigma resolvido.'}</p>}
      {imuneTotal && !editando && <p className="mb-2 text-sm text-ambar">Imune a todo dano enquanto o Enigma estiver ativo.</p>}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 xl:grid-cols-4">
        {sis.tiposDeDano.map((t) => {
          const r = fonte(t);
          const estilo = ESTILOS[r.estado === 'normal' ? (r.rd ? 'rd' : 'normal') : r.estado];
          return (
            <div key={t} className={`border px-2.5 py-2 ${estilo}`}>
              <p className="text-[13px]">{t}</p>
              {editando ? (
                <div className="mt-1 space-y-1">
                  <EntradaNumero min={0} max={999} valor={r.rd} aoMudar={(v) => set(t, { rd: v }, `rd-${t}`)} aria-label={`RD ${t}`} />
                  <select className="campo" value={r.estado} onChange={(e) => set(t, { estado: e.target.value })} aria-label={`Estado ${t}`}>
                    <option value="normal">Só RD</option><option value="imune">Imune</option><option value="vulneravel">Vulnerável</option>
                  </select>
                </div>
              ) : (
                <p className="font-crt text-2xl leading-none">
                  {r.estado === 'imune' ? 'Imune' : r.estado === 'vulneravel' ? `Vulnerável${r.rd ? ` / ${r.rd}` : ''}` : r.rd || '0'}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {editando
        ? <Texto className="mt-3" rotulo="Outras imunidades (condições, efeitos)" valor={a.imunidadesExtras} aoMudar={(v) => mudar({ imunidadesExtras: v }, 'imunidades')} />
        : a.imunidadesExtras && <p className="mt-3 text-sm"><span className="text-oliva">Também imune a: </span>{a.imunidadesExtras}</p>}
    </section>
  );
}

const semAcento = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function Pericias({ a, editando, mudar }) {
  const { rolar } = useArquivo();
  const { sis } = derivar(a);
  const [busca, setBusca] = useState('');
  const lista = editorDeLista(mudar, 'pericias');
  const bate = (n) => semAcento(n).includes(semAcento(busca.trim()));
  const visiveis = a.pericias.filter((p) => bate(p.nome));
  // Na busca, perícias fora da ficha também podem ser roladas (atributo puro) ou incluídas.
  const fora = Object.entries(sis.pericias).filter(([n]) => !a.pericias.some((p) => p.nome === n) && bate(n));
  const exata = [...a.pericias.map((p) => p.nome), ...Object.keys(sis.pericias)].some((n) => semAcento(n) === semAcento(busca.trim()));

  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-crt text-xl leading-none text-verde">Perícias</h3>
        <label className="flex w-full items-center gap-2 border border-borda bg-fundo2 px-2 focus-within:border-fosforo sm:w-64">
          <Search size={16} className="shrink-0 text-oliva" />
          <input className="min-h-[38px] w-full bg-transparent text-base outline-none placeholder:text-oliva md:text-sm" placeholder={editando ? 'Buscar ou criar perícia' : 'Buscar perícia'} aria-label="Buscar perícia" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
      </div>

      <div className={editando ? 'space-y-2' : 'grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3'}>
        {visiveis.map((p) => editando ? (
          <div key={p.id} className="grid grid-cols-[minmax(0,1fr)_70px_38px] items-end gap-2 border border-borda bg-fundo2 p-2 sm:grid-cols-[minmax(0,1fr)_80px_80px_80px_38px]">
            <Texto rotulo="Nome" valor={p.nome} aoMudar={(v) => lista.set(p.id, { nome: v }, 'nome')} />
            <label className="block"><span className="rotulo">Atributo</span>
              <select className="campo" value={p.atributo} onChange={(e) => lista.set(p.id, { atributo: e.target.value })}>{sis.atributos.map((x) => <option key={x.id}>{x.id}</option>)}</select>
            </label>
            <label className="block max-sm:col-start-1"><span className="rotulo">Bônus</span>
              <EntradaNumero min={-99} max={99} valor={p.bonus} aoMudar={(v) => lista.set(p.id, { bonus: v }, 'bonus')} />
            </label>
            <label className="block" title="Vazio usa o valor do atributo"><span className="rotulo">Dados</span>
              <input className="campo" inputMode="numeric" placeholder={String(a.atributos[p.atributo])} value={p.dados} onChange={(e) => /^\d{0,2}$/.test(e.target.value) && lista.set(p.id, { dados: e.target.value }, 'dados')} />
            </label>
            <button className="btn btn-icone btn-perigo" aria-label={`Excluir ${p.nome}`} onClick={() => lista.remover(p.id)}><Trash2 size={16} /></button>
          </div>
        ) : (
          <button key={p.id} className="flex min-h-[44px] items-center gap-2 border border-borda bg-fundo2 px-3 text-left hover:border-fosforo hover:bg-painel2" onClick={() => rolar.pericia(a, p)}>
            <Dices size={16} className="shrink-0 text-verde" aria-hidden />
            <span className="flex-1 truncate">{p.nome}</span>
            <span className="whitespace-nowrap text-sm text-fosforo">{textoPericia(sis, a, p)}</span>
          </button>
        ))}
      </div>
      {!a.pericias.length && !busca && <Vazio>Nenhuma perícia cadastrada.{!editando && ' Busque pelo nome para rolar só com o atributo.'}</Vazio>}

      {(editando || busca.trim()) && fora.length > 0 && (
        <div className="mt-3">
          <p className="rotulo">{editando ? 'Adicionar' : 'Fora da ficha (rola só o atributo)'}</p>
          <div className="flex flex-wrap gap-1.5">
            {fora.map(([n, at]) => (
              <button key={n} className="btn min-h-[34px] px-2 font-normal" onClick={() => (editando ? lista.incluir(novaPericia(n, at)) : rolar.pericia(a, { nome: n, atributo: at, bonus: 0, dados: '' }))}>
                {editando && <Plus size={14} />}{n}
              </button>
            ))}
          </div>
        </div>
      )}
      {editando && busca.trim() && !exata && (
        <button className="btn mt-3" onClick={() => { lista.incluir(novaPericia(busca.trim(), sis.atributos[0].id)); setBusca(''); }}><Plus size={16} /> Criar perícia "{busca.trim()}"</button>
      )}
      {!editando && busca.trim() && !visiveis.length && !fora.length && <Vazio>Nenhuma perícia com esse nome.</Vazio>}
    </section>
  );
}

export function textoPericia(sis, a, p) {
  const { qtd, manter } = sis.dadosDoAtributo(p.dados !== '' ? Number(p.dados) : a.atributos[p.atributo] ?? 0);
  return `${manter === 'menor' ? '−' : ''}${qtd}d20${p.bonus ? sinal(p.bonus) : ''}`;
}

export default function AbaResistencias(props) {
  return <div className="space-y-6"><GradeRD {...props} /><Pericias {...props} /></div>;
}
