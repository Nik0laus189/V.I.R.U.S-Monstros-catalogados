import { CircleCheck, Plus, Trash2 } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { novaPista, novaRevelacao } from '../lib/wiki.js';
import { plural } from '../lib/texto.js';
import { Area, Selo, Texto, Vazio } from '../componentes/ui.jsx';

const MINIMO = 3;

function Pergunta({ r }) {
  const { dados, mudarItem, retirar, editando } = useArquivo();
  const mudar = (m, marca) => mudarItem('revelacoes', r.id, m, marca);
  const pista = (id, m, marca) => mudar((x) => ({ ...x, pistas: x.pistas.map((p) => (p.id === id ? { ...p, ...m } : p)) }), marca && `${id}-${marca}`);
  const uteis = r.pistas.filter((p) => p.texto.trim() || p.evidenciaId);
  const achadas = uteis.filter((p) => p.achada).length;
  const faltam = MINIMO - uteis.length;
  return (
    <article className={`painel p-4 ${r.resolvida ? '!border-fosforo' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        {editando ? <Texto rotulo="Pergunta que os jogadores precisam responder" className="flex-1" valor={r.pergunta} aoMudar={(v) => mudar({ pergunta: v }, 'pergunta')} />
          : <h2 className="flex-1 font-crt text-2xl leading-tight text-fosforo">{r.pergunta || 'Pergunta sem texto'}</h2>}
        <button className={`btn ${r.resolvida ? 'btn-cheio' : ''}`} aria-pressed={r.resolvida} onClick={() => mudar({ resolvida: !r.resolvida })}><CircleCheck size={16} /> {r.resolvida ? 'Respondida' : 'Em aberto'}</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Selo>{achadas} de {plural(uteis.length, 'pista')} com o grupo</Selo>
        {!r.resolvida && faltam > 0 && <Selo cor="#ffb000">Falta{faltam > 1 ? 'm' : ''} {plural(faltam, 'pista')} para ter folga</Selo>}
      </div>
      {editando ? <Area rotulo="Resposta" linhas={2} className="mt-3" valor={r.resposta} aoMudar={(v) => mudar({ resposta: v }, 'resposta')} />
        : r.resposta && <p className="mt-3 border-l-2 border-ambar pl-3 text-sm"><b className="text-ambar">Resposta: </b>{r.resposta}</p>}
      <ul className="mt-3 space-y-1.5">
        {(editando ? r.pistas : uteis).map((p) => {
          const ev = dados.evidencias.find((e) => e.id === p.evidenciaId);
          return (
            <li key={p.id} className={`flex flex-wrap items-center gap-2 border p-2 ${p.achada ? 'border-fosforo/50 bg-painel2' : 'border-borda bg-fundo2'}`}>
              <input type="checkbox" checked={p.achada} aria-label={`Pista encontrada: ${p.texto || ev?.nome || 'sem texto'}`} onChange={() => pista(p.id, { achada: !p.achada })} />
              {editando ? (
                <>
                  <input className="campo !w-auto min-w-[180px] flex-1" placeholder="O que a pista mostra" aria-label="Texto da pista" value={p.texto} onChange={(e) => pista(p.id, { texto: e.target.value }, 'texto')} />
                  <select className="campo sm:!w-48" aria-label="Evidência ligada à pista" value={p.evidenciaId} onChange={(e) => pista(p.id, { evidenciaId: e.target.value })}>
                    <option value="">Sem evidência</option>{dados.evidencias.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
                  </select>
                  <button className="btn btn-icone btn-perigo" aria-label="Excluir pista" onClick={() => mudar((x) => ({ ...x, pistas: x.pistas.filter((y) => y.id !== p.id) }))}><Trash2 size={16} /></button>
                </>
              ) : <span className="flex-1 text-sm">{p.texto}{ev && <> <a className="text-ambar underline" href={`#evidencia-${ev.id}`}>{ev.nome}</a></>}</span>}
            </li>
          );
        })}
      </ul>
      {editando && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => mudar((x) => ({ ...x, pistas: [...x.pistas, novaPista()] }))}><Plus size={16} /> Pista</button>
          <button className="btn btn-perigo" onClick={() => retirar('revelacoes', r.id)}><Trash2 size={16} /> Excluir pergunta</button>
        </div>
      )}
    </article>
  );
}

export default function Pistas() {
  const { dados, incluir, telaSegura, setEditando } = useArquivo();
  if (telaSegura) return <Vazio>Pistas escondidas pela Tela segura.</Vazio>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[65ch] text-sm text-oliva">Escreva cada pergunta do caso e pelo menos três pistas que levem à resposta. Assim, se o grupo perder uma e entender errado outra, ainda sobra caminho.</p>
        <button className="btn btn-cheio" onClick={() => { incluir('revelacoes', novaRevelacao()); setEditando(true); }}><Plus size={16} /> Nova pergunta</button>
      </div>
      {dados.revelacoes.length ? <div className="grid items-start gap-4 xl:grid-cols-2">{dados.revelacoes.map((r) => <Pergunta key={r.id} r={r} />)}</div> : <Vazio>Nenhuma pergunta ainda. Comece por: quem fez isso, e por quê?</Vazio>}
    </div>
  );
}
