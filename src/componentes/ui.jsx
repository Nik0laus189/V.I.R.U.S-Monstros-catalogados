import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

export function Painel({ titulo, icone: Icone, acoes, className = '', children }) {
  return (
    <section className={`painel p-3 sm:p-4 ${className}`}>
      {titulo && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="titulo glitch flex items-center gap-2">
            {Icone && <Icone size={18} aria-hidden />}
            {titulo}
          </h2>
          {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Campo({ rotulo, children, className = '' }) {
  const id = useId();
  return (
    <div className={className}>
      <label className="rotulo" htmlFor={id}>{rotulo}</label>
      {children(id)}
    </div>
  );
}

export const Texto = ({ rotulo, valor, aoMudar, className, ...resto }) => (
  <Campo rotulo={rotulo} className={className}>
    {(id) => <input id={id} className="campo" value={valor} onChange={(e) => aoMudar(e.target.value)} {...resto} />}
  </Campo>
);

export const Area = ({ rotulo, valor, aoMudar, linhas = 3, className, ...resto }) => (
  <Campo rotulo={rotulo} className={className}>
    {(id) => <textarea id={id} rows={linhas} className="campo resize-y" value={valor} onChange={(e) => aoMudar(e.target.value)} {...resto} />}
  </Campo>
);

export const Selecao = ({ rotulo, valor, aoMudar, opcoes, vazio, className }) => {
  const lista = opcoes.map((o) => (typeof o === 'string' ? { id: o, nome: o } : o));
  const conhecido = valor === '' || lista.some((o) => o.id === valor);
  return (
    <Campo rotulo={rotulo} className={className}>
      {(id) => (
        <select id={id} className="campo" value={valor} onChange={(e) => aoMudar(e.target.value)}>
          {vazio !== undefined && <option value="">{vazio}</option>}
          {!conhecido && <option value={valor}>{valor}</option>}
          {lista.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      )}
    </Campo>
  );
};

/** Texto livre com sugestões. */
export const Sugestao = ({ rotulo, valor, aoMudar, opcoes, className, ...resto }) => {
  const lista = useId();
  return (
    <Campo rotulo={rotulo} className={className}>
      {(id) => (
        <>
          <input id={id} list={lista} className="campo" value={valor} onChange={(e) => aoMudar(e.target.value)} {...resto} />
          <datalist id={lista}>{opcoes.map((o) => <option key={o} value={o} />)}</datalist>
        </>
      )}
    </Campo>
  );
};

/** Input numérico que aceita estados intermediários ("", "-") sem gravar lixo na ficha. */
export function EntradaNumero({ valor, aoMudar, min = -Infinity, max = Infinity, className = '', ...resto }) {
  const [rascunho, setRascunho] = useState(null);
  const limitar = (n) => Math.max(min, Math.min(max, Math.trunc(n)));
  return (
    <input
      type="text" inputMode={min >= 0 ? 'numeric' : 'text'} className={`campo ${className}`}
      value={rascunho ?? String(valor)}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const t = e.target.value.replace(/[−–]/g, '-');
        if (!/^-?\d*$/.test(t)) return;
        setRascunho(t);
        if (/^-?\d+$/.test(t) && limitar(Number(t)) === Number(t)) aoMudar(Number(t));
      }}
      onBlur={() => {
        if (rascunho !== null && /^-?\d+$/.test(rascunho)) {
          const n = limitar(Number(rascunho));
          if (n !== valor) aoMudar(n);
        }
        setRascunho(null);
      }}
      {...resto}
    />
  );
}

export const Numero = ({ rotulo, className, ...resto }) => (
  <Campo rotulo={rotulo} className={className}>{(id) => <EntradaNumero id={id} {...resto} />}</Campo>
);

export const Marcar = ({ rotulo, valor, aoMudar, className = '' }) => (
  <label className={`flex min-h-[32px] cursor-pointer items-center gap-2 text-sm ${className}`}>
    <input type="checkbox" checked={valor} onChange={(e) => aoMudar(e.target.checked)} />
    <span>{rotulo}</span>
  </label>
);

export const Selo = ({ cor = '#4ade80', children, className = '', ...resto }) => (
  <span
    className={`inline-flex items-center gap-1 whitespace-nowrap border px-1.5 text-[13px] font-semibold ${className}`}
    style={{ color: cor, borderColor: `${cor}88`, background: `${cor}14` }} {...resto}
  >
    {children}
  </span>
);

export const Vazio = ({ children }) => <p className="border border-dashed border-borda p-4 text-center text-sm text-oliva">{children}</p>;

export function Modal({ titulo, aoFechar, children, largura = 'max-w-xl' }) {
  const ref = useRef(null);
  useEffect(() => {
    const dlg = ref.current;
    dlg.showModal();
    return () => dlg.close();
  }, []);
  return (
    <dialog
      ref={ref} aria-label={titulo}
      onCancel={(e) => { e.preventDefault(); aoFechar(); }}
      onMouseDown={(e) => e.target === ref.current && aoFechar()}
      className={`m-auto w-[calc(100%-24px)] ${largura} border border-fosforo/50 bg-painel p-0 text-texto backdrop:bg-black/75`}
    >
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="titulo">{titulo}</h2>
          <button className="btn btn-icone" onClick={aoFechar} aria-label="Fechar"><X size={18} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
