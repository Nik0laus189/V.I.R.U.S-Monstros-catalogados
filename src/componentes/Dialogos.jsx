import { useRef, useState } from 'react';
import { ClipboardCopy, Download, FileUp, RotateCcw } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { baixar, lerJSON, paraJSON } from '../lib/arquivo.js';
import { restaurar } from '../lib/modelo.js';
import { criarExemplos } from '../sistemas/exemplos.js';
import { Modal } from './ui.jsx';

export function DialogoJSON({ aoFechar }) {
  const { ameacas, ativa, importar, substituir } = useArquivo();
  const [escopo, setEscopo] = useState('todas');
  const [colado, setColado] = useState('');
  const [aviso, setAviso] = useState(null);
  const arquivo = useRef(null);
  const lista = escopo === 'ativa' && ativa ? [ativa] : ameacas;
  const json = () => paraJSON(lista);
  const ok = (texto) => setAviso({ texto });
  const erro = (texto) => setAviso({ texto, ruim: true });

  const copiar = async () => {
    try { await navigator.clipboard.writeText(json()); ok('JSON copiado.'); } catch { erro('O navegador bloqueou a cópia. Use Salvar arquivo.'); }
  };
  const salvar = async () => {
    const nome = escopo === 'ativa' ? (ativa?.nome ?? 'ameaca').normalize('NFD').replace(/\p{M}/gu, '').replace(/\W+/g, '-').toLowerCase() : 'arquivo-de-ameacas';
    try { await baixar(`${nome}.json`, json()); ok('Arquivo exportado.'); } catch { erro('O arquivo não foi salvo. Use Copiar JSON e cole em um arquivo de texto.'); }
  };
  const receber = (texto, trocar) => {
    try {
      const fichas = lerJSON(texto);
      (trocar ? substituir : importar)(fichas);
      setColado('');
      ok(`${fichas.length} ficha${fichas.length > 1 ? 's importadas' : ' importada'}.`);
    } catch (e) { erro(e.message); }
  };

  return (
    <Modal titulo="Exportar e importar" aoFechar={aoFechar}>
      <section className="space-y-3">
        <h3 className="font-semibold">Exportar</h3>
        <div className="flex flex-wrap gap-4 text-sm">
          {[['todas', `Todas (${ameacas.length})`], ['ativa', ativa ? `Só ${ativa.nome}` : 'Só a atual']].map(([id, nome]) => (
            <label key={id} className="flex cursor-pointer items-center gap-2"><input type="radio" name="escopo" className="accent-[#39ff14]" checked={escopo === id} onChange={() => setEscopo(id)} />{nome}</label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-cheio" onClick={salvar}><Download size={16} /> Salvar arquivo</button>
          <button className="btn" onClick={copiar}><ClipboardCopy size={16} /> Copiar JSON</button>
        </div>
      </section>
      <section className="mt-5 space-y-3 border-t border-borda pt-4">
        <h3 className="font-semibold">Importar</h3>
        <button className="btn" onClick={() => arquivo.current.click()}><FileUp size={16} /> Escolher arquivo</button>
        <input ref={arquivo} type="file" accept=".json,application/json" hidden onChange={async (e) => {
          const f = e.target.files[0];
          e.target.value = '';
          if (f) setColado(await f.text());
        }} />
        <textarea className="campo" rows={5} placeholder="Ou cole o JSON aqui" aria-label="JSON para importar" value={colado} onChange={(e) => setColado(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-cheio" disabled={!colado.trim()} onClick={() => receber(colado, false)}>Adicionar às fichas</button>
          <button className="btn btn-perigo" disabled={!colado.trim()} onClick={() => receber(colado, true)}>Substituir todas</button>
        </div>
      </section>
      {aviso && <p role="status" className={`mt-4 border px-3 py-2 text-sm ${aviso.ruim ? 'border-perigo/60 text-perigo' : 'border-fosforo/50 text-fosforo'}`}>{aviso.texto}</p>}
    </Modal>
  );
}

export function DialogoResetar({ aoFechar }) {
  const { ativa, atualizar, alterarTodas, substituir } = useArquivo();
  const feito = (fn) => () => { fn(); aoFechar(); };
  const opcoes = [
    ativa && [`Restaurar ${ativa.nome}`, 'PV cheios, primeira fase, enigma ativo e sem condições. A ficha não muda.', () => atualizar(ativa.id, restaurar)],
    ['Restaurar todas as ameaças', 'O mesmo para todas, e a rodada volta para 1.', () => alterarTodas(restaurar, { rodada: 1 })],
    ['Voltar aos exemplos', 'Apaga todas as fichas e recarrega as duas de exemplo.', () => substituir(criarExemplos()), true],
  ].filter(Boolean);
  return (
    <Modal titulo="Resetar" aoFechar={aoFechar}>
      <div className="space-y-2">
        {opcoes.map(([nome, texto, fn, grave]) => (
          <button key={nome} className={`btn w-full !justify-start gap-3 whitespace-normal p-3 text-left ${grave ? 'btn-perigo' : ''}`} onClick={feito(fn)}>
            <RotateCcw size={18} className="shrink-0" />
            <span><span className="block">{nome}</span><span className="block font-normal text-texto/80">{texto}</span></span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-oliva">Se errar, use Desfazer no topo antes de fechar a página.</p>
    </Modal>
  );
}

export function DialogoExcluir({ aoFechar }) {
  const { ativa, excluir } = useArquivo();
  if (!ativa) return null;
  return (
    <Modal titulo="Excluir ameaça" aoFechar={aoFechar} largura="max-w-md">
      <p>Excluir a ficha <b>{ativa.nome}</b>? Dá para desfazer enquanto a página estiver aberta.</p>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn" onClick={aoFechar}>Cancelar</button>
        <button className="btn btn-perigo" onClick={() => { excluir(ativa.id); aoFechar(); }}>Excluir ficha</button>
      </div>
    </Modal>
  );
}
