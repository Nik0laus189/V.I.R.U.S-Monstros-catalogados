import { faixaVD } from '../lib/modelo.js';
import { TIPOS_FICHA } from '../lib/wiki.js';
import { obterSistema } from '../sistemas/index.js';
import { EditorImagem, Imagem } from './Imagem.jsx';
import { BotaoFixar } from './comuns.jsx';
import { SelosAmeaca } from './SelosAmeaca.jsx';
import { Numero, Painel, Selecao, Sugestao, Texto } from './ui.jsx';

export const Retrato = ({ a, className }) => <Imagem src={a.retrato} vhs={a.retratoVhs} alt={`Retrato de ${a.nome}`} className={className} />;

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

export default function Identidade({ a, editando, mudar }) {
  const sis = obterSistema(a.sistema);
  const agente = a.tipo === 'agente';
  if (!editando) {
    return (
      <Painel>
        <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
          <Retrato a={a} className="self-start" />
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h2 className="glitch brilho font-crt text-3xl leading-[0.95] text-fosforo">{a.nome || 'Sem nome'}</h2>
              <BotaoFixar colecao="fichas" item={a} />
            </div>
            <p className="text-sm text-oliva">{[a.classificacao, a.codigo].filter(Boolean).join(', ')}</p>
            <div className="flex flex-wrap gap-1"><SelosAmeaca a={a} tipo /></div>
            {!agente && <EscalaVD sis={sis} vd={a.vd} />}
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
          {[['Jogador', agente && a.agente.jogador], ['Classe', agente && a.agente.classe], ['Tamanho', a.tamanho], ['Deslocamento', a.deslocamento], ['Subtipo', a.subtipo], ['Sentidos', a.sentidos]].filter(([, v]) => v).map(([n, v]) => (
            <div key={n} className="contents"><dt className="text-oliva">{n}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </Painel>
    );
  }
  const campo = (k) => ({ valor: a[k], aoMudar: (v) => mudar({ [k]: v }, k) });
  const mudarAgente = (m, marca) => mudar((x) => ({ ...x, agente: { ...x.agente, ...m } }), marca);
  const elementos = sis.elementos.map((e) => e.id);
  return (
    <Painel titulo="Identificação">
      <div className="grid gap-4 sm:grid-cols-[170px_minmax(0,1fr)] lg:grid-cols-[150px_minmax(0,1fr)]">
        <Retrato a={a} className="w-[150px] self-start sm:w-auto" />
        <EditorImagem src={a.retrato} vhs={a.retratoVhs} aoMudar={({ src, vhs }, marca) => mudar(src !== undefined ? { retrato: src } : { retratoVhs: vhs }, marca)} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Selecao rotulo="Tipo de registro" className="col-span-2" opcoes={TIPOS_FICHA} {...campo('tipo')} />
        <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
        <Sugestao rotulo="Classificação" opcoes={sis.classificacoes} {...campo('classificacao')} />
        <Texto rotulo="Código" placeholder="VÍRUS, ALM-02" {...campo('codigo')} />
        {agente ? (
          <>
            <Texto rotulo="Jogador" valor={a.agente.jogador} aoMudar={(v) => mudarAgente({ jogador: v }, 'jogador')} />
            <Sugestao rotulo="Classe" opcoes={sis.classes} valor={a.agente.classe} aoMudar={(v) => mudarAgente({ classe: v }, 'classe')} />
            <Numero rotulo="NEX (%)" min={0} max={99} valor={a.agente.nex} aoMudar={(v) => mudarAgente({ nex: v }, 'nex')} />
          </>
        ) : (
          <>
            <Numero rotulo="VD" min={0} max={9999} {...campo('vd')} />
            <div className="self-end pb-1"><EscalaVD sis={sis} vd={a.vd} /></div>
          </>
        )}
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
