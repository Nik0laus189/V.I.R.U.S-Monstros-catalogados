import { CalendarDays, Disc3, Network, Puzzle } from 'lucide-react';
import Cronologia from './Cronologia.jsx';
import Evidencias from './Evidencias.jsx';
import Mural from './Mural.jsx';
import Pistas from './Pistas.jsx';

const SECOES = [
  { id: 'evidencias', nome: 'Evidências', icone: Disc3, Tela: Evidencias },
  { id: 'pistas', nome: 'Pistas do caso', icone: Puzzle, Tela: Pistas },
  { id: 'mural', nome: 'Mural', icone: Network, Tela: Mural },
  { id: 'cronologia', nome: 'Cronologia', icone: CalendarDays, Tela: Cronologia },
];

export default function Investigacao({ rota, aberto }) {
  const { Tela } = SECOES.find((s) => s.id === rota.tela);
  return (
    <div className="space-y-4">
      <nav aria-label="Seções da investigação" className="flex flex-wrap gap-2">
        {SECOES.map(({ id, nome, icone: Icone }) => (
          <a key={id} href={`#${id}`} aria-current={rota.tela === id ? 'page' : undefined} className={`btn min-h-[42px] ${rota.tela === id ? 'border-fosforo text-fosforo' : ''}`}><Icone size={16} aria-hidden /> {nome}</a>
        ))}
      </nav>
      <Tela rota={rota} aberto={aberto} />
    </div>
  );
}
