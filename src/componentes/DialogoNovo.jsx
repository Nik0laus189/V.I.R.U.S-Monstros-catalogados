import { useState } from 'react';
import { CalendarPlus, Disc3, Ghost, Handshake, MapPin, Network, ShieldAlert, UserRoundSearch } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { novaEvidencia, novaFicha, novoEvento, novoLocal } from '../lib/wiki.js';
import { Modal, Texto } from './ui.jsx';

const OPCOES = [
  { id: 'ameaca', nome: 'Ameaça', dica: 'Ficha de combate completa', icone: Ghost },
  { id: 'npc_aliado', nome: 'NPC Aliado', dica: 'Ficha rápida', icone: Handshake },
  { id: 'npc_hostil', nome: 'NPC Hostil', dica: 'Ficha rápida', icone: ShieldAlert },
  { id: 'faccao', nome: 'Facção', dica: 'Grupo ou organização', icone: Network },
  { id: 'agente', nome: 'Agente', dica: 'Com Sanidade e PE', icone: UserRoundSearch },
  { id: 'local', nome: 'Local', dica: 'Risco, mapa e relatórios', icone: MapPin },
  { id: 'evidencia', nome: 'Evidência', dica: 'Fita, documento, foto', icone: Disc3 },
  { id: 'evento', nome: 'Evento', dica: 'Entra na cronologia', icone: CalendarPlus },
];
const PADRAO = { locais: 'local', evidencias: 'evidencia', pistas: 'evidencia', mural: 'evidencia', cronologia: 'evento' };

export default function DialogoNovo({ aoFechar, tela }) {
  const { incluir, setEditando } = useArquivo();
  const [tipo, setTipo] = useState(PADRAO[tela] ?? 'ameaca');
  const [nome, setNome] = useState('');
  const opcao = OPCOES.find((o) => o.id === tipo);

  const criar = (e) => {
    e.preventDefault();
    const n = { nome: nome.trim() || `${opcao.nome} sem nome` };
    const [colecao, prefixo, item] = tipo === 'local' ? ['locais', 'local', novoLocal(n)]
      : tipo === 'evidencia' ? ['evidencias', 'evidencia', novaEvidencia(n)]
        : tipo === 'evento' ? ['eventos', 'evento', novoEvento(n)]
          : ['fichas', 'ficha', novaFicha(tipo, n.nome)];
    incluir(colecao, item);
    setEditando(true);
    irPara(`${prefixo}-${item.id}`);
    aoFechar();
  };

  return (
    <Modal titulo="Novo registro" aoFechar={aoFechar} largura="max-w-2xl">
      <form onSubmit={criar} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Tipo de registro">
          {OPCOES.map(({ id, nome: n, dica, icone: Icone }) => (
            <button key={id} type="button" aria-pressed={tipo === id} onClick={() => setTipo(id)}
              className={`border p-3 text-left ${tipo === id ? 'border-fosforo bg-painel2 text-fosforo' : 'border-borda bg-fundo2 hover:border-verde'}`}>
              <Icone size={20} aria-hidden />
              <span className="mt-1.5 block font-semibold leading-tight">{n}</span>
              <span className="block text-[13px] leading-tight text-oliva">{dica}</span>
            </button>
          ))}
        </div>
        <Texto rotulo="Nome" valor={nome} aoMudar={setNome} placeholder="Pode mudar depois" />
        <button className="btn btn-cheio min-h-[44px] w-full">Criar {opcao.nome.toLowerCase().replace('npc', 'NPC')}</button>
      </form>
    </Modal>
  );
}
