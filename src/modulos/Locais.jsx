import { useState } from 'react';
import { ChevronDown, ChevronUp, FilePlus2, FileText, Radiation, Trash2 } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { obterSistema } from '../sistemas/index.js';
import { novoRelatorio } from '../lib/wiki.js';
import { plural, valorDaData } from '../lib/texto.js';
import { BotaoExibir, BotaoFixar, Filtros, Secreto, Transcricao, Vinculos, voltarPara } from '../componentes/comuns.jsx';
import { EditorImagem, Imagem } from '../componentes/Imagem.jsx';
import { Area, Painel, Selecao, Selo, Sugestao, Texto, Vazio } from '../componentes/ui.jsx';

function Risco({ nivel }) {
  const { niveisRisco } = obterSistema();
  const n = niveisRisco[nivel];
  return (
    <span className="inline-flex items-center gap-2 text-sm" style={{ color: n.cor }}>
      <Radiation size={16} aria-hidden />
      <span className="flex gap-0.5" aria-hidden>{niveisRisco.map((x, i) => <span key={x.nome} className="h-3 w-3" style={{ background: i <= nivel ? n.cor : '#1f4e2a' }} />)}</span>
      Risco {n.nome.toLowerCase()}
    </span>
  );
}

function Relatorio({ r, set, remover, editando, inicial }) {
  const [aberto, setAberto] = useState(inicial);
  const campo = (k) => ({ valor: r[k], aoMudar: (v) => set({ [k]: v }, k) });
  return (
    <li className="border border-borda bg-fundo2">
      <button className="flex w-full items-center gap-3 p-3 text-left hover:bg-painel2" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        <FileText size={18} className="shrink-0 text-verde" aria-hidden />
        <span className="flex-1"><b>{r.titulo || 'Sem título'}</b><span className="block text-[13px] text-oliva">{[r.data, r.sessao, r.agentes].filter(Boolean).join(', ') || 'Sem data'}</span></span>
        {aberto ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {aberto && (editando ? (
        <div className="grid gap-3 border-t border-borda p-3 sm:grid-cols-3">
          <Texto rotulo="Título" className="sm:col-span-3" {...campo('titulo')} />
          <Texto rotulo="Data" placeholder="14/06/1996" {...campo('data')} />
          <Texto rotulo="Sessão" {...campo('sessao')} />
          <Texto rotulo="Agentes" {...campo('agentes')} />
          <Area rotulo="Anomalias" linhas={2} className="sm:col-span-3" {...campo('anomalias')} />
          <Area rotulo="Relato" linhas={5} className="sm:col-span-3" {...campo('texto')} />
          <Area rotulo="Transcrição" linhas={4} className="sm:col-span-3" {...campo('transcricao')} />
          <button className="btn btn-perigo justify-self-start" onClick={remover}><Trash2 size={16} /> Excluir relatório</button>
        </div>
      ) : (
        <div className="space-y-3 border-t border-borda p-3 text-sm">
          {r.texto && <p className="whitespace-pre-line">{r.texto}</p>}
          {r.anomalias && <p className="border-l-2 border-ambar pl-3"><b className="text-ambar">Anomalias: </b>{r.anomalias}</p>}
          {r.transcricao && <Transcricao texto={r.transcricao} />}
          {!r.texto && !r.anomalias && !r.transcricao && <p className="text-oliva">Relatório em branco.</p>}
        </div>
      ))}
    </li>
  );
}

function Local({ l, editando }) {
  const { mudarItem, telaSegura } = useArquivo();
  const sis = obterSistema();
  const mudar = (m, marca) => mudarItem('locais', l.id, m, marca);
  const campo = (k) => ({ valor: l[k], aoMudar: (v) => mudar({ [k]: v }, k) });
  const relatorios = [...l.relatorios].sort((a, b) => (valorDaData(a.data) ?? Infinity) - (valorDaData(b.data) ?? Infinity) || 0);
  const mudarRel = (fn, marca) => mudar((x) => ({ ...x, relatorios: fn(x.relatorios) }), marca);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {voltarPara('locais', 'Todos os locais')}
        <BotaoExibir nome={l.nome} src={l.imagem} vhs={l.imagemVhs} linhas={[l.tipo, l.regiao]} texto={l.descricao} />
        <BotaoFixar colecao="locais" item={l} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <Painel>
            <Imagem src={l.imagem} vhs={l.imagemVhs} alt={`Imagem de ${l.nome}`} formato="aspect-[4/3]" />
            {editando ? (
              <div className="mt-4 space-y-4">
                <EditorImagem src={l.imagem} vhs={l.imagemVhs} aoMudar={({ src, vhs }, m) => mudar(src !== undefined ? { imagem: src } : { imagemVhs: vhs }, m)} />
                <div className="grid grid-cols-2 gap-3">
                  <Texto rotulo="Nome" className="col-span-2" {...campo('nome')} />
                  <Texto rotulo="Código" placeholder="SETOR-04" {...campo('codigo')} />
                  <Sugestao rotulo="Tipo" opcoes={sis.tiposLocal} {...campo('tipo')} />
                  <Texto rotulo="Região ou vínculo" className="col-span-2" {...campo('regiao')} />
                  <Sugestao rotulo="Status" opcoes={sis.statusLocal} {...campo('status')} />
                  <Selecao rotulo="Membrana" vazio="Não informada" opcoes={sis.membrana} {...campo('membrana')} />
                  <Selecao rotulo="Risco ou contaminação" className="col-span-2" opcoes={sis.niveisRisco.map((n, i) => ({ id: String(i), nome: `${i}: ${n.nome}` }))} valor={String(l.risco)} aoMudar={(v) => mudar({ risco: Number(v) })} />
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <h2 className="glitch brilho font-crt text-3xl leading-none text-fosforo">{l.nome}</h2>
                <p className="text-sm text-oliva">{[l.tipo, l.regiao, l.codigo].filter(Boolean).join(', ')}</p>
                <Risco nivel={l.risco} />
                <div className="flex flex-wrap gap-1.5">
                  {l.status && <Selo>{l.status}</Selo>}
                  {l.membrana && <Selo cor={['#4ade80', '#39ff14', '#ffb000', '#ff3b3b'][sis.membrana.indexOf(l.membrana)] ?? '#4ade80'}>Membrana {l.membrana.toLowerCase()}</Selo>}
                </div>
              </div>
            )}
          </Painel>
          <Painel><Vinculos tipo="local" id={l.id} titulo="Quem e o que está ligado aqui" /></Painel>
        </div>
        <div className="space-y-4">
          <Painel titulo="Descrição">
            {editando ? <Area rotulo="Descrição pública" linhas={6} {...campo('descricao')} /> : <p className="whitespace-pre-line">{l.descricao || 'Sem descrição.'}</p>}
            <Secreto className="mt-3" rotulo="Notas ocultas" linhas={5} editando={editando} {...campo('notasOcultas')} />
          </Painel>
          <Painel titulo="Relatórios de visita" acoes={<button className="btn" onClick={() => mudarRel((x) => [...x, novoRelatorio()])}><FilePlus2 size={16} /> Novo relatório</button>}>
            {telaSegura ? <p className="font-crt text-xl text-oliva">CONTEÚDO CENSURADO</p> : relatorios.length ? (
              <ol className="space-y-2">
                {relatorios.map((r, i) => (
                  <Relatorio key={r.id} r={r} editando={editando} inicial={i === relatorios.length - 1}
                    set={(m, marca) => mudarRel((x) => x.map((y) => (y.id === r.id ? { ...y, ...m } : y)), `${r.id}-${marca}`)}
                    remover={() => mudarRel((x) => x.filter((y) => y.id !== r.id))} />
                ))}
              </ol>
            ) : <Vazio>Nenhuma visita registrada. Os relatórios com data também aparecem na cronologia.</Vazio>}
            {!editando && !telaSegura && relatorios.length > 0 && <p className="mt-2 text-[13px] text-oliva">Para escrever nos relatórios, ligue a Edição no topo.</p>}
          </Painel>
        </div>
      </div>
    </div>
  );
}

export default function Locais({ aberto }) {
  const { dados, editando } = useArquivo();
  const [status, setStatus] = useState('');
  if (aberto) return <Local key={aberto.id} l={aberto} editando={editando} />;
  const usados = [...new Set(dados.locais.map((l) => l.status).filter(Boolean))];
  const lista = dados.locais.filter((l) => !status || l.status === status).sort((a, b) => b.risco - a.risco || a.nome.localeCompare(b.nome, 'pt-BR'));
  return (
    <div className="space-y-4">
      {usados.length > 1 && <Filtros rotulo="Status" valor={status} aoMudar={setStatus} opcoes={usados.map((s) => ({ id: s, nome: s }))} />}
      {lista.length ? (
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {lista.map((l) => (
            <li key={l.id}>
              <a href={`#local-${l.id}`} className="painel block h-full hover:!border-fosforo">
                <Imagem src={l.imagem} vhs={l.imagemVhs} alt="" formato="aspect-[16/9]" className="border-0" />
                <div className="space-y-1.5 p-3">
                  <h2 className="glitch font-crt text-2xl leading-none text-fosforo">{l.nome}</h2>
                  <p className="text-[13px] text-oliva">{[l.tipo, l.status, plural(l.relatorios.length, 'relatório')].filter(Boolean).join(', ')}</p>
                  <Risco nivel={l.risco} />
                </div>
              </a>
            </li>
          ))}
        </ul>
      ) : <Vazio>Nenhum local catalogado. Crie um em Novo registro.</Vazio>}
    </div>
  );
}
