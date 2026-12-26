import { useState } from 'react';
import { EyeOff, Link2, Lock, Monitor, Plus, Star, X } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { novoVinculo, paraRef, todosRefs, vinculosDe } from '../lib/wiki.js';
import { Imagem } from './Imagem.jsx';
import { Area, Modal, Selo } from './ui.jsx';

/** Texto que só o mestre vê. Some quando a Tela segura está ligada. */
export function Secreto({ rotulo, valor, aoMudar, editando, linhas = 3, className = '', vazio = 'Sem anotação.' }) {
  const { telaSegura } = useArquivo();
  if (telaSegura) {
    return (
      <div className={`border border-dashed border-borda bg-fundo2 p-3 ${className}`}>
        <h4 className="flex items-center gap-1.5 text-[13px] text-oliva"><EyeOff size={14} aria-hidden /> {rotulo}</h4>
        <p className="font-crt text-xl leading-tight text-oliva">CONTEÚDO CENSURADO</p>
      </div>
    );
  }
  if (editando) return <Area rotulo={`${rotulo} (só o mestre)`} linhas={linhas} valor={valor} aoMudar={aoMudar} className={className} />;
  return (
    <div className={`border border-ambar/30 bg-ambar/5 p-3 ${className}`}>
      <h4 className="flex items-center gap-1.5 text-[13px] text-ambar"><Lock size={14} aria-hidden /> {rotulo}</h4>
      <p className="whitespace-pre-line text-sm">{valor || vazio}</p>
    </div>
  );
}

export function BotaoFixar({ colecao, item }) {
  const { mudarItem } = useArquivo();
  return (
    <button className={`btn btn-icone ${item.fixado ? 'btn-ambar' : ''}`} aria-pressed={item.fixado} title={item.fixado ? 'Tirar do painel' : 'Fixar no painel'} aria-label={item.fixado ? 'Tirar do painel' : 'Fixar no painel'}
      onClick={() => mudarItem(colecao, item.id, { fixado: !item.fixado })}>
      <Star size={16} fill={item.fixado ? 'currentColor' : 'none'} />
    </button>
  );
}

export function LinkRegistro({ r, detalhe, className = '' }) {
  return (
    <a href={`#${r.tipo}-${r.id}`} className={`block border border-borda bg-fundo2 px-3 py-2 hover:border-fosforo hover:bg-painel2 ${className}`}>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-semibold text-texto">{r.nome}</span>
        <Selo cor={r.cor}>{r.rotulo}</Selo>
      </span>
      {detalhe && <span className="block text-[13px] text-oliva">{detalhe}</span>}
    </a>
  );
}

/** Ligações com outros registros. Criar de um lado já aparece no outro. */
export function Vinculos({ tipo, id, titulo = 'Vínculos' }) {
  const { dados, mudarDados, telaSegura } = useArquivo();
  const ref = paraRef(tipo, id);
  const [alvo, setAlvo] = useState('');
  const [rotulo, setRotulo] = useState('');
  const atuais = vinculosDe(dados, ref);
  const livres = todosRefs(dados).filter((r) => r.ref !== ref && !atuais.some((v) => v.outro.ref === r.ref));
  const grupos = [...new Set(livres.map((r) => r.rotulo))];
  const ligar = (e) => {
    e.preventDefault();
    if (!livres.some((r) => r.ref === alvo)) return;
    mudarDados((d) => ({ ...d, vinculos: [...d.vinculos, novoVinculo(ref, alvo, rotulo.trim())] }));
    setAlvo('');
    setRotulo('');
  };
  if (telaSegura) return <p className="flex items-center gap-1.5 text-sm text-oliva"><EyeOff size={14} aria-hidden /> Vínculos escondidos pela Tela segura.</p>;
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 font-crt text-xl leading-none text-verde"><Link2 size={16} aria-hidden /> {titulo}</h3>
      {atuais.length > 0 ? (
        <ul className="mb-3 grid gap-1.5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))]">
          {atuais.map((v) => (
            <li key={v.id} className="flex">
              <LinkRegistro r={v.outro} detalhe={v.rotulo} className="flex-1" />
              <button className="w-9 shrink-0 border border-l-0 border-borda text-oliva hover:text-perigo" aria-label={`Desfazer vínculo com ${v.outro.nome}`} title="Remover vínculo"
                onClick={() => mudarDados((d) => ({ ...d, vinculos: d.vinculos.filter((x) => x.id !== v.id) }))}><X size={14} className="mx-auto" /></button>
            </li>
          ))}
        </ul>
      ) : <p className="mb-3 text-sm text-oliva">Nada ligado a este registro ainda.</p>}
      {livres.length > 0 && (
        <form className="flex flex-wrap gap-2" onSubmit={ligar}>
          <select className="campo" aria-label="Registro para vincular" value={alvo} onChange={(e) => setAlvo(e.target.value)}>
            <option value="">Vincular a…</option>
            {grupos.map((g) => <optgroup key={g} label={g}>{livres.filter((r) => r.rotulo === g).map((r) => <option key={r.ref} value={r.ref}>{r.nome}</option>)}</optgroup>)}
          </select>
          <input className="campo !w-auto flex-1" placeholder="Relação (opcional)" aria-label="Descrição da relação" value={rotulo} onChange={(e) => setRotulo(e.target.value)} />
          <button className="btn" disabled={!alvo}><Plus size={16} /> Vincular</button>
        </form>
      )}
    </section>
  );
}

/** Mostra só a parte pública, em tela cheia, para virar o monitor aos jogadores. */
export function BotaoExibir({ nome, src, vhs, linhas = [], texto, transcricao }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button className="btn" onClick={() => setAberto(true)}><Monitor size={16} /> Mostrar aos jogadores</button>
      {aberto && (
        <Modal titulo={nome} aoFechar={() => setAberto(false)} largura="max-w-4xl">
          {src && <Imagem src={src} vhs={vhs} alt={nome} formato="h-[50vh]" inteira />}
          {linhas.filter(Boolean).length > 0 && <p className="mt-3 font-crt text-xl text-verde">{linhas.filter(Boolean).join(' / ')}</p>}
          {texto && <p className="mt-3 whitespace-pre-line text-base">{texto}</p>}
          {transcricao && <Transcricao texto={transcricao} />}
        </Modal>
      )}
    </>
  );
}

export const Transcricao = ({ texto }) => (
  <div className="mt-3 border-l-2 border-fosforo/60 bg-fundo px-3 py-2 font-crt text-xl leading-snug text-verde">
    <p className="whitespace-pre-line">{texto}</p>
  </div>
);

/** Filtros em pílulas. Escolher a ativa de novo limpa o filtro. */
export const Filtros = ({ rotulo, opcoes, valor, aoMudar }) => (
  <div className="flex flex-wrap gap-1.5" role="group" aria-label={rotulo}>
    {[{ id: '', nome: 'Todos' }, ...opcoes].map((o) => (
      <button key={o.id} aria-pressed={valor === o.id} className={`btn min-h-[34px] px-2.5 ${valor === o.id ? 'border-fosforo text-fosforo' : 'font-normal'}`} onClick={() => aoMudar(valor === o.id ? '' : o.id)}>
        {o.nome}{o.total !== undefined && <span className="text-oliva">{o.total}</span>}
      </button>
    ))}
  </div>
);

export const voltarPara = (rota, texto) => <a className="btn" href={`#${rota}`} onClick={(e) => { e.preventDefault(); irPara(rota); }}>← {texto}</a>;
