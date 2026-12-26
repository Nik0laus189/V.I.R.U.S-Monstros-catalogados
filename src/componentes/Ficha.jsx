import { useState } from 'react';
import { Swords } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import PerfilNpc, { FichaRapida } from './FichaRapida.jsx';
import Identidade from './Identidade.jsx';
import Enigma from './Enigma.jsx';
import StatusCombate from './StatusCombate.jsx';
import Presenca from './Presenca.jsx';
import Atributos from './Atributos.jsx';
import AbaAcoes from './abas/AbaAcoes.jsx';
import AbaResistencias from './abas/AbaResistencias.jsx';
import AbaHabilidades from './abas/AbaHabilidades.jsx';
import AbaCondicoes from './abas/AbaCondicoes.jsx';
import { Marcar } from './ui.jsx';

const ABAS = [
  { id: 'acoes', nome: 'Ataques e ações', Conteudo: AbaAcoes },
  { id: 'resistencias', nome: 'Resistências e perícias', Conteudo: AbaResistencias },
  { id: 'habilidades', nome: 'Habilidades e rituais', Conteudo: AbaHabilidades },
  { id: 'condicoes', nome: 'Condições, vínculos e notas', Conteudo: AbaCondicoes },
];

export default function Ficha({ a, editando }) {
  const { atualizar } = useArquivo();
  const [aba, setAba] = useState('acoes');
  const mudar = (m, marca) => atualizar(a.id, m, marca);
  const props = { a, editando, mudar };
  if (a.modoRapido) return <FichaRapida {...props} />;
  const { Conteudo } = ABAS.find((x) => x.id === aba);

  const setas = (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    const i = (ABAS.findIndex((x) => x.id === aba) + passo + ABAS.length) % ABAS.length;
    setAba(ABAS[i].id);
    e.currentTarget.children[i].focus();
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(340px,5fr)_minmax(0,7fr)]">
      <div className="space-y-4">
        <Identidade {...props} />
        {a.tipo !== 'ameaca' && a.tipo !== 'agente' && <PerfilNpc {...props} />}
        {a.tipo !== 'agente' && <Enigma {...props} />}
        <StatusCombate {...props} />
        {a.tipo !== 'agente' && <Presenca {...props} />}
      </div>
      <div className="space-y-4">
      <Atributos {...props} />
      <div className="painel">
        <div role="tablist" aria-label="Seções da ficha" className="grid grid-cols-2 border-b border-borda xl:grid-cols-4" onKeyDown={setas}>
          {ABAS.map((x) => (
            <button key={x.id} id={`aba-${x.id}`} role="tab" aria-selected={aba === x.id} aria-controls="painel-aba" tabIndex={aba === x.id ? 0 : -1} onClick={() => setAba(x.id)}
              className={`min-h-[46px] border-b-2 px-2 text-sm font-semibold ${aba === x.id ? 'border-fosforo bg-painel2 text-fosforo' : 'border-transparent text-oliva hover:text-texto'}`}>
              {x.nome}{x.id === 'condicoes' && a.condicoes.length > 0 && <span className="ml-1 text-ambar">({a.condicoes.length})</span>}
            </button>
          ))}
        </div>
        <div id="painel-aba" role="tabpanel" aria-labelledby={`aba-${aba}`} className="p-3 sm:p-4"><Conteudo {...props} /></div>
        <div className="flex items-center gap-2 border-t border-borda px-4 py-2 text-oliva">
          <Swords size={16} aria-hidden /><Marcar rotulo="Mostrar no Modo combate" valor={a.emMesa} aoMudar={(v) => mudar({ emMesa: v })} />
        </div>
      </div>
      </div>
    </div>
  );
}
