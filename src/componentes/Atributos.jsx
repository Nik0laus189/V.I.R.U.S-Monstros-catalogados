import { useState } from 'react';
import { Dices } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { obterSistema } from '../sistemas/index.js';
import { EntradaNumero, Painel } from './ui.jsx';

export function BotoesAtributo({ a, bonus = 0, compacto }) {
  const { rolar } = useArquivo();
  const sis = obterSistema(a.sistema);
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {sis.atributos.map((at) => {
        const { qtd, manter } = sis.dadosDoAtributo(a.atributos[at.id]);
        const dica = `${at.nome}: rola ${qtd}d20 e fica com o ${manter}`;
        return (
          <button key={at.id} title={dica} aria-label={dica} onClick={() => rolar.atributo(a, at, bonus)}
            className={`group border border-borda bg-fundo2 text-center transition-colors hover:border-fosforo hover:bg-painel2 ${compacto ? 'py-1' : 'py-2'}`}>
            <span className="block text-[13px] text-oliva">{at.id}</span>
            <span className={`glitch block font-crt leading-none text-fosforo ${compacto ? 'text-2xl' : 'text-4xl'}`}>{a.atributos[at.id]}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Atributos({ a, editando, mudar }) {
  const sis = obterSistema(a.sistema);
  const [bonus, setBonus] = useState(0);
  return (
    <Painel titulo="Atributos" icone={Dices}>
      {editando ? (
        <div className="grid grid-cols-5 gap-1.5">
          {sis.atributos.map((at) => (
            <label key={at.id} className="text-center text-[13px] text-oliva">
              {at.id}
              <EntradaNumero className="text-center" min={-5} max={30} valor={a.atributos[at.id]}
                aoMudar={(v) => mudar((x) => ({ ...x, atributos: { ...x.atributos, [at.id]: v } }), at.id)} aria-label={at.nome} />
            </label>
          ))}
        </div>
      ) : (
        <>
          <BotoesAtributo a={a} bonus={bonus} />
          <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Bônus de perícia somado ao teste">
            {sis.treinamentos.map((t) => (
              <button key={t.nome} title={t.nome} aria-pressed={bonus === t.bonus} onClick={() => setBonus(t.bonus)}
                className={`btn min-h-[34px] flex-1 px-1 ${bonus === t.bonus ? 'border-fosforo text-fosforo' : 'font-normal'}`}>+{t.bonus}</button>
            ))}
            <EntradaNumero className="!w-[64px] text-center" min={-99} max={99} valor={bonus} aoMudar={setBonus} aria-label="Outro bônus" />
          </div>
        </>
      )}
    </Painel>
  );
}
