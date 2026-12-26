import { useState } from 'react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { obterSistema } from '../sistemas/index.js';
import { BotaoExibir, BotaoFixar, Filtros, Secreto, Transcricao, Vinculos, voltarPara } from '../componentes/comuns.jsx';
import { EditorImagem, Imagem } from '../componentes/Imagem.jsx';
import { Area, Painel, Selecao, Selo, Sugestao, Texto, Vazio } from '../componentes/ui.jsx';

const Sigilo = ({ nome }) => <Selo cor={obterSistema().sigilos.find((s) => s.nome === nome)?.cor}>{nome}</Selo>;

function Evidencia({ e, editando }) {
  const { mudarItem } = useArquivo();
  const sis = obterSistema();
  const mudar = (m, marca) => mudarItem('evidencias', e.id, m, marca);
  const campo = (k) => ({ valor: e[k], aoMudar: (v) => mudar({ [k]: v }, k) });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {voltarPara('evidencias', 'Todas as evidências')}
        <BotaoExibir nome={e.nome} src={e.imagem} vhs={e.imagemVhs} linhas={[e.tipo, e.codigo, e.data]} texto={e.descricao} transcricao={e.transcricao} />
        <BotaoFixar colecao="evidencias" item={e} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Painel>
          <Imagem src={e.imagem} vhs={e.imagemVhs} alt={`Imagem de ${e.nome}`} formato="aspect-[4/3]" />
          {editando ? (
            <div className="mt-4 space-y-4">
              <EditorImagem src={e.imagem} vhs={e.imagemVhs} aoMudar={({ src, vhs }, m) => mudar(src !== undefined ? { imagem: src } : { imagemVhs: vhs }, m)} />
              <div className="grid grid-cols-2 gap-3">
                <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
                <Texto rotulo="Código" placeholder="EV-003" {...campo('codigo')} />
                <Sugestao rotulo="Tipo" opcoes={sis.tiposEvidencia} {...campo('tipo')} />
                <Selecao rotulo="Nível de sigilo" opcoes={sis.sigilos.map((s) => s.nome)} {...campo('sigilo')} />
                <Selecao rotulo="Situação" opcoes={sis.statusEvidencia} {...campo('status')} />
                <Texto rotulo="Data" placeholder="14/06/1996" className="col-span-2" {...campo('data')} />
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              <h2 className="glitch brilho font-crt text-3xl leading-none text-fosforo">{e.nome}</h2>
              <p className="text-sm text-oliva">{[e.tipo, e.codigo, e.data].filter(Boolean).join(', ')}</p>
              <div className="flex flex-wrap items-center gap-1.5"><Sigilo nome={e.sigilo} /></div>
              <Selecao rotulo="Situação" opcoes={sis.statusEvidencia} {...campo('status')} />
            </div>
          )}
        </Painel>
        <div className="space-y-4">
          <Painel titulo="Conteúdo">
            {editando ? (
              <div className="space-y-3"><Area rotulo="Descrição" linhas={4} {...campo('descricao')} /><Area rotulo="Transcrição" linhas={6} placeholder="[03:07] A porta abre sozinha." {...campo('transcricao')} /></div>
            ) : (
              <><p className="whitespace-pre-line">{e.descricao || 'Sem descrição.'}</p>{e.transcricao && <Transcricao texto={e.transcricao} />}</>
            )}
            <Secreto className="mt-3" rotulo="Notas ocultas" editando={editando} {...campo('notasOcultas')} />
          </Painel>
          <Painel><Vinculos tipo="evidencia" id={e.id} titulo="Ligada a" /></Painel>
        </div>
      </div>
    </div>
  );
}

export default function Evidencias({ aberto }) {
  const { dados, editando } = useArquivo();
  const sis = obterSistema();
  const [status, setStatus] = useState('');
  if (aberto) return <Evidencia key={aberto.id} e={aberto} editando={editando} />;
  const lista = dados.evidencias.filter((e) => !status || e.status === status);
  return (
    <div className="space-y-4">
      <Filtros rotulo="Situação" valor={status} aoMudar={setStatus} opcoes={sis.statusEvidencia.map((s) => ({ id: s, nome: s, total: dados.evidencias.filter((e) => e.status === s).length })).filter((o) => o.total)} />
      {lista.length ? (
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {lista.map((e) => (
            <li key={e.id}>
              <a href={`#evidencia-${e.id}`} className="painel flex h-full gap-3 p-3 hover:!border-fosforo hover:bg-painel2">
                <Imagem src={e.imagem} vhs={e.imagemVhs} alt="" className="w-24 shrink-0 self-start" />
                <span className="flex flex-col items-start gap-1.5">
                  <span className="glitch font-crt text-2xl leading-none text-fosforo">{e.nome}</span>
                  <span className="text-[13px] text-oliva">{[e.tipo, e.codigo, e.status].filter(Boolean).join(', ')}</span>
                  <Sigilo nome={e.sigilo} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : <Vazio>Nenhuma evidência aqui. Crie uma em Novo registro.</Vazio>}
    </div>
  );
}
