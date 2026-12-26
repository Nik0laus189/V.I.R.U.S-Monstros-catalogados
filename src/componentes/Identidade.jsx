import { useRef, useState } from 'react';
import { ImageUp, Trash2, UserX } from 'lucide-react';
import { faixaVD } from '../lib/modelo.js';
import { imagemParaDataURL } from '../lib/arquivo.js';
import { obterSistema } from '../sistemas/index.js';
import { SelosAmeaca } from './SeletorAmeacas.jsx';
import { Marcar, Numero, Painel, Selecao, Sugestao, Texto } from './ui.jsx';

export function Retrato({ a, className = '' }) {
  const [falhou, setFalhou] = useState('');
  const temImagem = a.retrato && falhou !== a.retrato;
  return (
    <div className={`relative aspect-square overflow-hidden border border-borda ${a.retratoVhs && temImagem ? 'retrato-vhs' : ''} ${className}`}>
      {temImagem ? (
        <img src={a.retrato} alt={`Retrato de ${a.nome}`} className="h-full w-full object-cover" onError={() => setFalhou(a.retrato)} />
      ) : (
        <div className="sem-sinal flex h-full flex-col items-center justify-center gap-1 text-oliva">
          <UserX size={28} aria-hidden />
          <span className="font-crt text-xl leading-none">SEM SINAL</span>
        </div>
      )}
    </div>
  );
}

function EscalaVD({ sis, vd }) {
  const faixa = faixaVD(sis, vd);
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {sis.faixasVD.map((f) => <span key={f.nome} className="h-1.5 flex-1" style={{ background: f.cor, opacity: f === faixa ? 1 : 0.2 }} />)}
      </div>
      <p className="mt-1 text-[13px]" style={{ color: faixa.cor }}>Ameaça {faixa.nome.toLowerCase()}</p>
    </div>
  );
}

function EditorRetrato({ a, mudar }) {
  const ref = useRef(null);
  const [erro, setErro] = useState('');
  const enviar = async (arquivo) => {
    if (!arquivo) return;
    try {
      const retrato = await imagemParaDataURL(arquivo);
      mudar({ retrato });
      setErro('');
    } catch {
      setErro('Não foi possível ler esta imagem. Tente PNG, JPG ou WebP.');
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button className="btn flex-1" onClick={() => ref.current.click()}><ImageUp size={16} /> Enviar imagem</button>
        {a.retrato && <button className="btn btn-icone btn-perigo" onClick={() => mudar({ retrato: '' })} aria-label="Remover retrato"><Trash2 size={16} /></button>}
      </div>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { enviar(e.target.files[0]); e.target.value = ''; }} />
      <Texto rotulo="Ou URL da imagem" placeholder="https://" valor={a.retrato.startsWith('data:') ? '' : a.retrato} aoMudar={(v) => mudar({ retrato: v.trim() }, 'retrato')} />
      <Marcar rotulo="Filtro VHS no retrato" valor={a.retratoVhs} aoMudar={(v) => mudar({ retratoVhs: v })} />
      {erro && <p role="alert" className="text-sm text-perigo">{erro}</p>}
    </div>
  );
}

export default function Identidade({ a, editando, mudar }) {
  const sis = obterSistema(a.sistema);
  if (!editando) {
    return (
      <Painel>
        <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
          <Retrato a={a} className="self-start" />
          <div className="space-y-2">
            <h2 className="glitch brilho font-crt text-3xl leading-[0.95] text-fosforo">{a.nome || 'Sem nome'}</h2>
            <p className="text-sm text-oliva">{[a.classificacao, a.codigo].filter(Boolean).join(', ')}</p>
            <div className="flex flex-wrap gap-1"><SelosAmeaca a={a} /></div>
            <EscalaVD sis={sis} vd={a.vd} />
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
          {[['Tamanho', a.tamanho], ['Deslocamento', a.deslocamento], ['Subtipo', a.subtipo], ['Sentidos', a.sentidos]].filter(([, v]) => v).map(([n, v]) => (
            <div key={n} className="contents"><dt className="text-oliva">{n}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </Painel>
    );
  }
  const campo = (k) => ({ valor: a[k], aoMudar: (v) => mudar({ [k]: v }, k) });
  const elementos = sis.elementos.map((e) => e.id);
  return (
    <Painel titulo="Identificação">
      <div className="grid gap-4 sm:grid-cols-[170px_minmax(0,1fr)] lg:grid-cols-[150px_minmax(0,1fr)]">
        <Retrato a={a} className="w-[150px] self-start sm:w-auto" />
        <EditorRetrato a={a} mudar={mudar} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
        <Sugestao rotulo="Classificação" opcoes={sis.classificacoes} {...campo('classificacao')} />
        <Texto rotulo="Código" placeholder="VÍRUS, ALM-02" {...campo('codigo')} />
        <Numero rotulo="VD" min={0} max={9999} {...campo('vd')} />
        <div className="self-end pb-1"><EscalaVD sis={sis} vd={a.vd} /></div>
        <Selecao rotulo="Elemento principal" vazio="Nenhum" opcoes={elementos} {...campo('elemento')} />
        <Selecao rotulo="Elemento secundário" vazio="Nenhum" opcoes={elementos} {...campo('elementoSecundario')} />
        <Texto rotulo="Subtipo" {...campo('subtipo')} />
        <Selecao rotulo="Tamanho" opcoes={sis.tamanhos} {...campo('tamanho')} />
        <Texto rotulo="Deslocamento" className="col-span-2" {...campo('deslocamento')} />
        <Texto rotulo="Sentidos" className="col-span-2" {...campo('sentidos')} />
      </div>
    </Painel>
  );
}
