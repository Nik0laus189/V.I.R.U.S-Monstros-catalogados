import { derivar, novaCondicao } from '../../lib/modelo.js';
import { Secreto, Vinculos } from '../comuns.jsx';
import { CondicaoPersonalizada, CondicoesAtivas } from '../Condicoes.jsx';
import { editorDeLista } from './AbaAcoes.jsx';

const NOTAS = [
  ['aparencia', 'Aparência e sinais VHS'],
  ['comportamento', 'Comportamento'],
  ['fraquezas', 'Fraquezas narrativas'],
  ['ganchos', 'Ganchos de investigação'],
];

export { NOTAS };

export default function AbaCondicoes({ a, editando, mudar }) {
  const { sis } = derivar(a);
  const lista = editorDeLista(mudar, 'condicoes');
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="font-crt text-xl leading-none text-verde">Condições ativas</h3>
        <CondicoesAtivas a={a} mudar={mudar} />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Condições prontas">
          {sis.condicoes.map((c) => {
            const ativa = a.condicoes.find((x) => x.nome === c.nome);
            return (
              <button key={c.nome} title={c.efeito} aria-pressed={!!ativa} className={`btn min-h-[34px] px-2 ${ativa ? 'btn-ambar' : 'font-normal'}`}
                onClick={() => (ativa ? lista.remover(ativa.id) : lista.incluir(novaCondicao(c)))}>{c.nome}</button>
            );
          })}
        </div>
        <CondicaoPersonalizada mudar={mudar} />
      </section>

      <Vinculos tipo="ficha" id={a.id} titulo="Vínculos com a wiki" />

      <section>
        <h3 className="mb-2 font-crt text-xl leading-none text-verde">Notas do mestre</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {NOTAS.map(([k, nome]) => (
            <Secreto key={k} rotulo={nome} linhas={4} editando={editando} valor={a.notas[k]} aoMudar={(v) => mudar((x) => ({ ...x, notas: { ...x.notas, [k]: v } }), `nota-${k}`)} />
          ))}
        </div>
      </section>
    </div>
  );
}
