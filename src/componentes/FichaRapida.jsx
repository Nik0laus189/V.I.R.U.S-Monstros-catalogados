import { ArrowUpRight, Swords, UserRound } from 'lucide-react';
import { obterSistema } from '../sistemas/index.js';
import { TIPOS_FICHA } from '../lib/wiki.js';
import { NOTAS } from './abas/AbaCondicoes.jsx';
import { BotaoFixar, Secreto, Vinculos } from './comuns.jsx';
import { Retrato } from './Identidade.jsx';
import { EditorImagem } from './Imagem.jsx';
import { SelosAmeaca } from './SelosAmeaca.jsx';
import { Area, Painel, Selecao, Selo, Sugestao, Texto } from './ui.jsx';

const CORES_STATUS = { Vivo: '#4ade80', Desaparecido: '#ffb000', Corrompido: '#c08bff', Morto: '#ff3b3b' };

function CamposNpc({ a, editando, mudar }) {
  const sis = obterSistema(a.sistema);
  const campo = (k) => ({ valor: a.npc[k], aoMudar: (v) => mudar((x) => ({ ...x, npc: { ...x.npc, [k]: v } }), `npc-${k}`) });
  if (editando) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <Texto rotulo="Papel" {...campo('papel')} />
        <Texto rotulo="Afiliação ou facção" {...campo('afiliacao')} />
        <Selecao rotulo="Status" opcoes={sis.statusNpc} {...campo('status')} />
        <Sugestao rotulo="Atitude" opcoes={sis.atitudes} {...campo('atitude')} />
        <Area rotulo="Falas marcantes" className="sm:col-span-2" linhas={2} {...campo('falas')} />
        <Secreto rotulo="Motivação" editando {...campo('motivacao')} />
        <Secreto rotulo="Segredo" editando {...campo('segredo')} />
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
        {[['Papel', a.npc.papel], ['Afiliação', a.npc.afiliacao], ['Atitude', a.npc.atitude]].filter(([, v]) => v).map(([n, v]) => (
          <div key={n} className="contents"><dt className="text-oliva">{n}</dt><dd>{v}</dd></div>
        ))}
        <dt className="text-oliva">Status</dt><dd><Selo cor={CORES_STATUS[a.npc.status]}>{a.npc.status}</Selo></dd>
      </dl>
      {a.npc.falas && <blockquote className="whitespace-pre-line border-l-2 border-fosforo/60 pl-3 font-crt text-2xl leading-tight text-verde">{a.npc.falas}</blockquote>}
      <div className="grid gap-3 sm:grid-cols-2"><Secreto rotulo="Motivação" valor={a.npc.motivacao} /><Secreto rotulo="Segredo" valor={a.npc.segredo} /></div>
    </div>
  );
}

/** Perfil narrativo dentro da ficha completa de NPCs e facções. */
export default function PerfilNpc(props) {
  return (
    <Painel titulo="Perfil" icone={UserRound} acoes={props.editando && <button className="btn" onClick={() => props.mudar({ modoRapido: true, emMesa: false })}>Usar ficha rápida</button>}>
      <CamposNpc {...props} />
    </Painel>
  );
}

export function FichaRapida({ a, editando, mudar }) {
  const campo = (k) => ({ valor: a[k], aoMudar: (v) => mudar({ [k]: v }, k) });
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(320px,5fr)]">
      <div className="space-y-4">
        <Painel>
          <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
            <Retrato a={a} className="w-[180px] self-start sm:w-auto" />
            {editando ? (
              <div className="grid grid-cols-2 gap-3">
                <Selecao rotulo="Tipo de registro" className="col-span-2" opcoes={TIPOS_FICHA} valor={a.tipo} aoMudar={(v) => mudar({ tipo: v, ...(v === 'ameaca' || v === 'agente' ? { modoRapido: false } : {}) })} />
                <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
                <Texto rotulo="Código" {...campo('codigo')} />
                <Texto rotulo="Classificação" {...campo('classificacao')} />
                <div className="col-span-2"><EditorImagem src={a.retrato} vhs={a.retratoVhs} aoMudar={({ src, vhs }, m) => mudar(src !== undefined ? { retrato: src } : { retratoVhs: vhs }, m)} /></div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="glitch brilho font-crt text-4xl leading-[0.95] text-fosforo">{a.nome || 'Sem nome'}</h2>
                  <BotaoFixar colecao="fichas" item={a} />
                </div>
                <p className="text-sm text-oliva">{[a.classificacao, a.codigo].filter(Boolean).join(', ')}</p>
                <div className="flex flex-wrap gap-1"><SelosAmeaca a={a} tipo /></div>
                <p className="pt-1">{a.npc.papel}</p>
              </div>
            )}
          </div>
          <div className="mt-4 border-t border-borda pt-4"><CamposNpc a={a} editando={editando} mudar={mudar} /></div>
        </Painel>
        <Painel titulo="Entrou em combate?">
          <p className="mb-3 text-sm text-oliva">A ficha completa tem PV, atributos, ataques e perícias. Nada do que está aqui se perde.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-cheio" onClick={() => mudar({ modoRapido: false })}><ArrowUpRight size={16} /> Promover para ficha completa</button>
            <button className="btn btn-perigo" onClick={() => mudar({ modoRapido: false, tipo: 'ameaca', emMesa: true })}><Swords size={16} /> Transformar em ameaça</button>
          </div>
        </Painel>
      </div>
      <div className="space-y-4">
        <Painel><Vinculos tipo="ficha" id={a.id} /></Painel>
        <Painel titulo="Notas do mestre">
          <div className="space-y-3">
            {NOTAS.filter(([k]) => editando || a.notas[k]).map(([k, nome]) => (
              <Secreto key={k} rotulo={nome} editando={editando} valor={a.notas[k]} aoMudar={(v) => mudar((x) => ({ ...x, notas: { ...x.notas, [k]: v } }), `nota-${k}`)} />
            ))}
            {!editando && !Object.values(a.notas).some(Boolean) && <p className="text-sm text-oliva">Sem anotações.</p>}
          </div>
        </Painel>
      </div>
    </div>
  );
}
