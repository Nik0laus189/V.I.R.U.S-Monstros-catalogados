import { useRef, useState } from 'react';
import { ClipboardCopy, Download, FileUp, RotateCcw } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { baixar, espacoUsado, lerJSON, paraJSON } from '../lib/arquivo.js';
import { nomeDeArquivo, plural } from '../lib/texto.js';
import { dadosVazios, juntar, REGISTROS } from '../lib/wiki.js';
import { restaurar } from '../lib/modelo.js';
import { criarExemplos } from '../sistemas/exemplos.js';
import { Modal } from './ui.jsx';

const total = (d) => ['fichas', 'locais', 'evidencias', 'eventos', 'revelacoes', 'relogios'].reduce((n, k) => n + d[k].length, 0);
const LIMITE_MB = 10;

export function DialogoJSON({ aoFechar, rota, aberto }) {
  const { dados, mudarDados } = useArquivo();
  const [escopo, setEscopo] = useState('tudo');
  const [colado, setColado] = useState('');
  const [aviso, setAviso] = useState(null);
  const arquivo = useRef(null);
  const soAberto = escopo === 'aberto' && aberto;
  const json = () => paraJSON(soAberto ? { ...dadosVazios(), [REGISTROS[rota.tipo].chave]: [aberto] } : dados);
  const mb = espacoUsado();
  const ok = (texto) => setAviso({ texto });
  const erro = (texto) => setAviso({ texto, ruim: true });

  const copiar = async () => {
    try { await navigator.clipboard.writeText(json()); ok('JSON copiado.'); } catch { erro('O navegador bloqueou a cópia. Use Salvar arquivo.'); }
  };
  const salvar = async () => {
    const nome = soAberto ? nomeDeArquivo(aberto.nome) : `backup-wiki-${new Date().toLocaleDateString('sv')}`;
    try { await baixar(`${nome}.json`, json()); ok('Arquivo exportado.'); } catch { erro('O arquivo não foi salvo. Use Copiar JSON e cole em um arquivo de texto.'); }
  };
  const receber = (texto, trocar) => {
    try {
      const novo = lerJSON(texto);
      if (trocar) {
        mudarDados(() => novo);
        ok(`Backup restaurado: ${plural(total(novo), 'registro')}.`);
      } else {
        const { incluidos } = juntar(dados, novo);
        mudarDados((d) => juntar(d, novo).dados);
        ok(incluidos ? `${plural(incluidos, 'registro novo', 'registros novos')}.` : 'Tudo que está nesse arquivo já existe aqui.');
      }
      setColado('');
    } catch (e) { erro(e.message); }
  };

  return (
    <Modal titulo="Exportar e importar" aoFechar={aoFechar}>
      <section className="space-y-3">
        <h3 className="font-semibold">Exportar</h3>
        <div className="flex flex-wrap gap-4 text-sm">
          {[['tudo', `Wiki completa (${plural(total(dados), 'registro')})`], ...(aberto ? [['aberto', `Só ${aberto.nome}`]] : [])].map(([id, nome]) => (
            <label key={id} className="flex cursor-pointer items-center gap-2"><input type="radio" name="escopo" className="accent-[#39ff14]" checked={escopo === id} onChange={() => setEscopo(id)} />{nome}</label>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-cheio" onClick={salvar}><Download size={16} /> Salvar arquivo</button>
          <button className="btn" onClick={copiar}><ClipboardCopy size={16} /> Copiar JSON</button>
        </div>
        <p className={`text-[13px] ${mb > LIMITE_MB * 0.8 ? 'text-perigo' : 'text-oliva'}`}>Espaço usado neste navegador: {mb.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de cerca de {LIMITE_MB} MB. Imagens enviadas são o que mais pesa.</p>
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
          <button className="btn btn-cheio" disabled={!colado.trim()} onClick={() => receber(colado, false)}>Adicionar ao arquivo</button>
          <button className="btn btn-perigo" disabled={!colado.trim()} onClick={() => receber(colado, true)}>Restaurar backup (substitui tudo)</button>
        </div>
      </section>
      {aviso && <p role="status" className={`mt-4 border px-3 py-2 text-sm ${aviso.ruim ? 'border-perigo/60 text-perigo' : 'border-fosforo/50 text-fosforo'}`}>{aviso.texto}</p>}
    </Modal>
  );
}

export function DialogoResetar({ aoFechar, rota, aberto }) {
  const { atualizar, mudarDados } = useArquivo();
  const ficha = rota.tipo === 'ficha' && aberto && !aberto.modoRapido ? aberto : null;
  const feito = (fn) => () => { fn(); aoFechar(); };
  const opcoes = [
    ficha && [`Restaurar ${ficha.nome}`, 'PV cheios, primeira fase, enigma ativo e sem condições. A ficha não muda.', () => atualizar(ficha.id, restaurar)],
    ['Encerrar o combate', 'O mesmo para todas as fichas, e a rodada volta para 1.', () => mudarDados((d) => ({ ...d, fichas: d.fichas.map(restaurar), combate: { rodada: 1, turno: '' } }))],
    ['Começar uma wiki vazia', 'Apaga todos os registros. Exporte um backup antes.', () => { mudarDados(dadosVazios); irPara('painel'); }, true],
    ['Voltar aos exemplos', 'Apaga todos os registros e recarrega o caso de exemplo.', () => { mudarDados(criarExemplos); irPara('painel'); }, true],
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

export function DialogoExcluir({ aoFechar, rota, aberto }) {
  const { excluir } = useArquivo();
  if (!aberto) return null;
  return (
    <Modal titulo="Excluir registro" aoFechar={aoFechar} largura="max-w-md">
      <p>Excluir <b>{aberto.nome}</b> e os vínculos dele? Dá para desfazer enquanto a página estiver aberta.</p>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn" onClick={aoFechar}>Cancelar</button>
        <button className="btn btn-perigo" onClick={() => { excluir(rota.tipo, aberto.id); irPara(rota.tela); aoFechar(); }}>Excluir registro</button>
      </div>
    </Modal>
  );
}
