import { useState } from 'react';
import { AlarmClock, Archive, BookOpen, Dices, Disc3, Ghost, MapPin, Minus, Plus, Shuffle, Star, Trash2, TriangleAlert, UserPlus } from 'lucide-react';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { irPara } from '../estado/useRota.js';
import { criarExemplos } from '../sistemas/exemplos.js';
import { IMPROVISOS } from '../sistemas/improviso.js';
import { juntar, novaEvidencia, novaFicha, novoEvento, novoRelogio, pendencias, todosRefs } from '../lib/wiki.js';
import { LinkRegistro } from '../componentes/comuns.jsx';
import { Area, EntradaNumero, Painel as Bloco, Texto } from '../componentes/ui.jsx';

function Caderno() {
  const { dados, mudarDados, telaSegura } = useArquivo();
  const { sessao } = dados;
  const set = (m, marca) => mudarDados((d) => ({ ...d, sessao: { ...d.sessao, ...m } }), marca);
  const arquivar = () => mudarDados((d) => ({
    ...d,
    eventos: [...d.eventos, novoEvento({ nome: d.sessao.titulo.trim() || `Sessão ${d.sessao.numero}`, tipo: 'Sessão', sessao: `Sessão ${d.sessao.numero}`, data: new Date().toLocaleDateString('pt-BR'), notasOcultas: d.sessao.notas })],
    sessao: { numero: d.sessao.numero + 1, titulo: '', notas: '' },
  }));
  return (
    <Bloco titulo={`Sessão ${sessao.numero}`} icone={BookOpen}
      acoes={<button className="btn" disabled={!sessao.titulo.trim() && !sessao.notas.trim()} title="Guarda as notas na cronologia e começa a próxima sessão" onClick={arquivar}><Archive size={16} /> Encerrar sessão</button>}>
      {telaSegura ? <p className="font-crt text-xl text-oliva">CONTEÚDO CENSURADO</p> : (
        <div className="space-y-3">
          <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-3">
            <label className="block"><span className="rotulo">Número</span><EntradaNumero min={0} max={9999} valor={sessao.numero} aoMudar={(v) => set({ numero: v }, 'sessao-n')} /></label>
            <Texto rotulo="Título" valor={sessao.titulo} aoMudar={(v) => set({ titulo: v }, 'sessao-t')} />
          </div>
          <Area rotulo="Caderno do mestre" linhas={9} placeholder="Cena de abertura, cenas possíveis, o que aconteceu" valor={sessao.notas} aoMudar={(v) => set({ notas: v }, 'sessao-notas')} />
        </div>
      )}
    </Bloco>
  );
}

function Mostrador({ r, aoMudar }) {
  const n = r.segmentos;
  const ponto = (i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return `${32 + 28 * Math.cos(a)} ${32 + 28 * Math.sin(a)}`; };
  const cor = r.cheios >= n ? '#ff3b3b' : r.cheios >= n / 2 ? '#ffb000' : '#39ff14';
  return (
    <button className="shrink-0" onClick={() => aoMudar(r.cheios >= n ? 0 : r.cheios + 1)} title={r.cheios >= n ? 'Zerar' : 'Avançar'} aria-label={`${r.nome || 'Relógio'}: ${r.cheios} de ${n}. ${r.cheios >= n ? 'Zerar' : 'Avançar'}`}>
      <svg viewBox="0 0 64 64" width="64" height="64">
        {Array.from({ length: n }, (_, i) => <path key={i} d={`M32 32L${ponto(i)}A28 28 0 ${n < 2 ? 1 : 0} 1 ${ponto(i + 1)}Z`} fill={i < r.cheios ? cor : '#0a120b'} stroke="#2f7340" strokeWidth="1.5" />)}
      </svg>
    </button>
  );
}

function Relogios() {
  const { dados, incluir, mudarItem, retirar, telaSegura } = useArquivo();
  const [editar, setEditar] = useState('');
  const novo = () => { const r = novoRelogio(); incluir('relogios', r); setEditar(r.id); };
  return (
    <Bloco titulo="Relógios de ameaça" icone={AlarmClock} acoes={<button className="btn" onClick={novo}><Plus size={16} /> Relógio</button>}>
      {telaSegura ? <p className="font-crt text-xl text-oliva">CONTEÚDO CENSURADO</p> : (
        <ul className="space-y-3">
          {dados.relogios.map((r) => {
            const set = (m, marca) => mudarItem('relogios', r.id, m, marca);
            const cheio = r.cheios >= r.segmentos;
            return (
              <li key={r.id} className={`border p-3 ${cheio ? 'border-perigo bg-perigo/5' : 'border-borda bg-fundo2'}`}>
                <div className="flex items-center gap-3">
                  <Mostrador r={r} aoMudar={(v) => set({ cheios: v })} />
                  <div className="flex-1">
                    <p className="font-semibold leading-snug">{r.nome || 'Relógio sem nome'}</p>
                    <p className={`text-[13px] ${cheio ? 'text-perigo' : 'text-oliva'}`}>{cheio ? 'Aconteceu: ' : ''}{r.consequencia || `${r.cheios} de ${r.segmentos}`}</p>
                    <div className="mt-1 flex gap-1.5">
                      <button className="btn btn-icone min-h-[32px] !w-8" disabled={!r.cheios} aria-label={`Voltar ${r.nome}`} onClick={() => set({ cheios: r.cheios - 1 })}><Minus size={14} /></button>
                      <button className="btn min-h-[32px] px-2 font-normal" aria-expanded={editar === r.id} onClick={() => setEditar(editar === r.id ? '' : r.id)}>{editar === r.id ? 'Pronto' : 'Editar'}</button>
                    </div>
                  </div>
                </div>
                {editar === r.id && (
                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_90px] gap-2">
                    <Texto rotulo="O que está chegando" valor={r.nome} aoMudar={(v) => set({ nome: v }, 'nome')} />
                    <label className="block"><span className="rotulo">Partes</span><EntradaNumero min={2} max={12} valor={r.segmentos} aoMudar={(v) => set({ segmentos: v, cheios: Math.min(r.cheios, v) }, 'seg')} /></label>
                    <Texto rotulo="O que acontece ao completar" className="col-span-2" valor={r.consequencia} aoMudar={(v) => set({ consequencia: v }, 'cons')} />
                    <button className="btn btn-perigo col-span-2" onClick={() => retirar('relogios', r.id)}><Trash2 size={16} /> Excluir relógio</button>
                  </div>
                )}
              </li>
            );
          })}
          {!dados.relogios.length && <li className="text-sm text-oliva">Crie um relógio para o que avança se o grupo demorar: o ritual, a polícia, a Membrana.</li>}
        </ul>
      )}
    </Bloco>
  );
}

function Improviso() {
  const { incluir, setEditando, telaSegura } = useArquivo();
  const [r, setR] = useState(null);
  const guardar = () => {
    const { criar } = r;
    const [colecao, prefixo, item] = criar.tipo === 'npc' ? ['fichas', 'ficha', (() => { const f = novaFicha('npc_aliado', criar.nome); return { ...f, npc: { ...f.npc, ...criar.npc } }; })()]
      : ['evidencias', 'evidencia', novaEvidencia({ nome: criar.nome, tipo: 'Fita VHS', descricao: criar.descricao })];
    incluir(colecao, item);
    setEditando(true);
    irPara(`${prefixo}-${item.id}`);
  };
  return (
    <Bloco titulo="Improviso" icone={Shuffle}>
      <div className="flex flex-wrap gap-1.5">{IMPROVISOS.map((x) => <button key={x.id} className="btn" onClick={() => setR(x.gerar())}><Dices size={16} /> {x.nome}</button>)}</div>
      {r && !telaSegura && (
        <div className="mt-3 border-l-2 border-fosforo bg-fundo2 p-3" aria-live="polite">
          <p className="font-crt text-2xl leading-none text-fosforo">{r.titulo}</p>
          <p className="mt-1 text-sm">{r.texto}</p>
          {r.criar && <button className="btn mt-2" onClick={guardar}><UserPlus size={16} /> Salvar no arquivo</button>}
        </div>
      )}
    </Bloco>
  );
}

export default function Painel() {
  const { dados, mudarDados, telaSegura } = useArquivo();
  const fixados = todosRefs(dados).filter((r) => r.item.fixado);
  const alertas = pendencias(dados);
  const semWiki = !dados.locais.length && !dados.evidencias.length && !dados.eventos.length;
  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-3 gap-2 sm:gap-4">
        {[['fichas', 'ficha', Ghost], ['locais', 'local', MapPin, 'locais'], ['evidencias', 'evidência', Disc3]].map(([rota, um, Icone, varios]) => [rota, dados[rota].length === 1 ? um : varios ?? `${um}s`, Icone, dados[rota].length]).map(([rota, nome, Icone, n]) => (
          <li key={rota}><a href={`#${rota}`} className="painel flex flex-wrap items-center gap-x-3 p-3 hover:!border-fosforo"><Icone size={22} className="text-verde" aria-hidden /><span className="font-crt text-4xl leading-none text-fosforo">{n}</span><span className="text-sm text-oliva">{nome}</span></a></li>
        ))}
      </ul>
      {semWiki && (
        <Bloco titulo="Sua wiki está começando">
          <p className="mb-3 text-sm">Suas fichas estão aqui. Agora dá para catalogar locais, evidências, pistas e eventos, e ligar tudo. Quer ver um caso pronto como referência?</p>
          <button className="btn btn-cheio" onClick={() => mudarDados((d) => juntar(d, criarExemplos()).dados)}>Adicionar o caso de exemplo</button>
        </Bloco>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4"><Caderno /><Improviso /></div>
        <div className="space-y-4">
          <Relogios />
          <Bloco titulo="Fixados" icone={Star}>
            {fixados.length ? <div className="grid gap-1.5 sm:grid-cols-2">{fixados.map((r) => <LinkRegistro key={r.ref} r={r} />)}</div> : <p className="text-sm text-oliva">Toque na estrela de um registro para deixá-lo à mão aqui.</p>}
          </Bloco>
          {!telaSegura && (
            <Bloco titulo="Pontas soltas" icone={TriangleAlert}>
              {alertas.length ? (
                <ul className="space-y-1.5">{alertas.slice(0, 6).map((p, i) => <li key={i}><a href={`#${p.rota}`} className="block border-l-2 border-ambar bg-fundo2 px-3 py-1.5 text-sm hover:bg-painel2"><b>{p.nome}</b> <span className="text-ambar">{p.motivo}</span></a></li>)}
                  {alertas.length > 6 && <li className="text-sm text-oliva">E mais {alertas.length - 6}.</li>}</ul>
              ) : <p className="text-sm text-oliva">Tudo amarrado: perguntas com três pistas e evidências com vínculo.</p>}
            </Bloco>
          )}
        </div>
      </div>
    </div>
  );
}
