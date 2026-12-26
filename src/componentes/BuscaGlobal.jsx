import { useState } from 'react';
import { Search } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { buscar } from '../lib/wiki.js';
import { Modal, Selo } from './ui.jsx';

export default function BuscaGlobal({ aoFechar }) {
  const { dados, telaSegura } = useArquivo();
  const [texto, setTexto] = useState('');
  const [foco, setFoco] = useState(0);
  const achados = buscar(dados, texto, telaSegura);
  const abrir = (r) => { irPara(r.rota); aoFechar(); };
  const teclas = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setFoco((f) => Math.min(achados.length - 1, f + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setFoco((f) => Math.max(0, f - 1)); }
    if (e.key === 'Enter' && achados[foco]) { e.preventDefault(); abrir(achados[foco]); }
  };
  return (
    <Modal titulo="Buscar no arquivo" aoFechar={aoFechar} largura="max-w-2xl">
      <label className="flex items-center gap-2 border border-borda bg-fundo2 px-3 focus-within:border-fosforo">
        <Search size={18} className="shrink-0 text-verde" />
        <input autoFocus className="min-h-[48px] w-full bg-transparent text-base outline-none placeholder:text-oliva" placeholder="Fichas, locais, relatórios, evidências, pistas"
          aria-label="Buscar em tudo" value={texto} onChange={(e) => { setTexto(e.target.value); setFoco(0); }} onKeyDown={teclas} />
      </label>
      <ul className="mt-3 max-h-[55vh] space-y-1 overflow-y-auto">
        {achados.map((r, i) => (
          <li key={r.rota + i}>
            <button className={`w-full border px-3 py-2 text-left ${i === foco ? 'border-fosforo bg-painel2' : 'border-borda'}`} onClick={() => abrir(r)} onMouseMove={() => setFoco(i)}>
              <span className="flex flex-wrap items-center gap-2"><b>{r.nome}</b><Selo cor={r.cor}>{r.rotulo}</Selo></span>
              {r.trecho && <span className="block text-[13px] text-oliva">{r.trecho}</span>}
            </button>
          </li>
        ))}
      </ul>
      {!achados.length && <p className="py-6 text-center text-sm text-oliva">{texto.trim() ? 'Nada encontrado.' : 'Procura também dentro de relatórios, transcrições e notas.'}</p>}
    </Modal>
  );
}
