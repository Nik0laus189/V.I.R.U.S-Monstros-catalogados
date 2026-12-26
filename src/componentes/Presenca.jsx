import { Brain, Dices } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { Area, Marcar, Numero, Painel, Texto } from './ui.jsx';

export const rolarPresenca = (rolar, a) => rolar.dano(a, { nome: 'Presença Perturbadora', dano: a.presenca.dano, critico: '' });

export default function Presenca({ a, editando, mudar }) {
  const { rolar } = useArquivo();
  const p = a.presenca;
  const set = (m, marca) => mudar((x) => ({ ...x, presenca: { ...x.presenca, ...m } }), marca);
  if (!p.existe && !editando) return null;
  return (
    <Painel titulo="Presença perturbadora" icone={Brain}
      acoes={editando ? <Marcar rotulo="Possui" valor={p.existe} aoMudar={(v) => set({ existe: v })} />
        : p.dano && <button className="btn" onClick={() => rolarPresenca(rolar, a)}><Dices size={16} /> Rolar dano</button>}>
      {editando ? p.existe && (
        <div className="grid grid-cols-2 gap-3">
          <Numero rotulo="DT" min={0} max={99} valor={p.dt} aoMudar={(v) => set({ dt: v }, 'pp-dt')} />
          <Numero rotulo="NEX mínimo para imunidade (%)" min={0} max={100} valor={p.nexImune} aoMudar={(v) => set({ nexImune: v }, 'pp-nex')} />
          <Texto rotulo="Dano mental" className="col-span-2" valor={p.dano} aoMudar={(v) => set({ dano: v }, 'pp-dano')} />
          <Area rotulo="Descrição" linhas={2} className="col-span-2" valor={p.descricao} aoMudar={(v) => set({ descricao: v }, 'pp-desc')} />
        </div>
      ) : (
        <>
          <p className="font-crt text-2xl leading-tight">DT {p.dt} <span className="text-oliva">/</span> {p.dano || 'sem dano'} <span className="text-oliva">/</span> NEX {p.nexImune}%+ é imune</p>
          {p.descricao && <p className="mt-1 text-sm text-oliva">{p.descricao}</p>}
        </>
      )}
    </Painel>
  );
}
