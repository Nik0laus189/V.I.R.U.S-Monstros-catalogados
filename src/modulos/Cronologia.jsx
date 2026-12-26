import { useEffect, useState } from 'react';
import { ArrowUpRight, Trash2 } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { obterSistema } from '../sistemas/index.js';
import { linhaDoTempo, vinculosDe } from '../lib/wiki.js';
import { Filtros, Secreto, Vinculos } from '../componentes/comuns.jsx';
import { Area, Selo, Sugestao, Texto, Vazio } from '../componentes/ui.jsx';

const CORES = { Passado: '#a9b8ad', Evento: '#ffb000', Sessão: '#39ff14', Prazo: '#ff3b3b', Relatório: '#5cc8ff' };

function Evento({ e, aberto }) {
  const { dados, mudarItem, excluir, editando, telaSegura } = useArquivo();
  const [detalhes, setDetalhes] = useState(aberto);
  useEffect(() => { if (aberto) setDetalhes(true); }, [aberto]);
  const campo = (k) => ({ valor: e[k], aoMudar: (v) => mudarItem('eventos', e.id, { [k]: v }, k) });
  const ligados = telaSegura ? [] : vinculosDe(dados, `evento:${e.id}`);
  if (editando) {
    return (
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <Texto rotulo="Título" className="sm:col-span-3" {...campo('nome')} />
          <Texto rotulo="Data" placeholder="1996, 06/1996 ou 14/06/1996" {...campo('data')} />
          <Sugestao rotulo="Tipo" opcoes={obterSistema().tiposEvento} {...campo('tipo')} />
          <Texto rotulo="Sessão" {...campo('sessao')} />
          <Area rotulo="Descrição" className="sm:col-span-3" {...campo('descricao')} />
          <Secreto rotulo="Notas ocultas" className="sm:col-span-3" linhas={2} editando {...campo('notasOcultas')} />
        </div>
        <Vinculos tipo="evento" id={e.id} />
        <button className="btn btn-perigo" onClick={() => excluir('evento', e.id)}><Trash2 size={16} /> Excluir evento</button>
      </div>
    );
  }
  return (
    <>
      <h2 className="glitch font-crt text-2xl leading-none text-texto">{e.nome}</h2>
      {e.descricao && <p className="mt-1 whitespace-pre-line text-sm">{e.descricao}</p>}
      {ligados.length > 0 && <p className="mt-2 flex flex-wrap gap-1.5">{ligados.map((v) => <a key={v.id} href={`#${v.outro.tipo}-${v.outro.id}`} className="hover:brightness-150"><Selo cor={v.outro.cor}>{v.outro.nome}</Selo></a>)}</p>}
      {e.notasOcultas && (detalhes ? <Secreto className="mt-2" rotulo="Notas ocultas" valor={e.notasOcultas} /> : <button className="mt-2 text-sm text-ambar underline" onClick={() => setDetalhes(true)}>Ver notas ocultas</button>)}
    </>
  );
}

export default function Cronologia({ aberto }) {
  const { dados, telaSegura } = useArquivo();
  const [tipo, setTipo] = useState('');
  const itens = linhaDoTempo(dados).map((x) => ({ ...x, tipo: x.origem === 'relatorio' ? 'Relatório' : x.evento.tipo })).filter((x) => !(telaSegura && x.origem === 'relatorio'));
  const tipos = [...new Set(itens.map((x) => x.tipo).filter(Boolean))];
  const visiveis = itens.filter((x) => !tipo || x.tipo === tipo || x.evento?.id === aberto?.id);

  useEffect(() => {
    if (aberto) document.getElementById(`item-${aberto.id}`)?.scrollIntoView({ block: 'center' });
  }, [aberto?.id]);

  if (!itens.length) return <Vazio>Linha do tempo vazia. Crie um evento em Novo registro, ou date um relatório de visita.</Vazio>;
  return (
    <div className="space-y-4">
      <Filtros rotulo="Tipo de evento" valor={tipo} aoMudar={setTipo} opcoes={tipos.map((t) => ({ id: t, nome: t }))} />
      <ol className="relative ml-2 border-l-2 border-borda">
        {visiveis.map((x) => {
          const cor = CORES[x.tipo] ?? '#4ade80';
          const sessao = x.evento?.sessao || x.relatorio?.sessao;
          return (
            <li key={x.chave} id={`item-${x.evento?.id ?? x.chave}`} className="relative pb-5 pl-6">
              <span className="absolute -left-[8px] top-2 h-3.5 w-3.5 border-2 bg-fundo" style={{ borderColor: cor }} aria-hidden />
              <div className="mb-1 flex flex-wrap items-center gap-2"><span className="font-crt text-xl leading-none" style={{ color: cor }}>{x.data || 'Sem data'}</span>{x.tipo && <Selo cor={cor}>{x.tipo}</Selo>}{sessao && <span className="text-[13px] text-oliva">{sessao}</span>}</div>
              <div className={`painel p-3 ${x.evento && x.evento.id === aberto?.id ? '!border-fosforo' : ''}`}>
                {x.evento ? <Evento e={x.evento} aberto={x.evento.id === aberto?.id} /> : (
                  <a href={`#local-${x.local.id}`} className="block hover:text-fosforo">
                    <span className="flex items-center gap-1 font-crt text-2xl leading-none">{x.relatorio.titulo} <ArrowUpRight size={16} className="shrink-0" /></span>
                    <span className="text-sm text-oliva">{x.local.nome}</span>
                    {x.relatorio.anomalias && <span className="mt-1 block text-sm">{x.relatorio.anomalias}</span>}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
