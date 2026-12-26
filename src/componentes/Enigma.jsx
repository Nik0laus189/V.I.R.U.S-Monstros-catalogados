import { LockKeyhole, LockKeyholeOpen, TriangleAlert } from 'lucide-react';
import { alternarEnigma } from '../lib/modelo.js';
import { sinal } from '../lib/dados.js';
import { obterSistema } from '../sistemas/index.js';
import { useArquivo } from '../estado/ArquivoContext.jsx';
import { Area, Marcar, Numero, Painel } from './ui.jsx';

export function useAlternarEnigma(a) {
  const { atualizar, registrar } = useArquivo();
  return () => {
    const depois = alternarEnigma(a);
    atualizar(a.id, alternarEnigma);
    const pv = depois.fases[a.faseAtual].pvAtual - a.fases[a.faseAtual].pvAtual;
    registrar({
      tipo: 'aviso', ameaca: a.nome, titulo: depois.enigma.resolvido ? 'Enigma de Medo resolvido' : 'Enigma de Medo reativado',
      detalhe: pv ? `PV ${sinal(pv)}` : '', destaque: depois.enigma.resolvido ? null : 'alerta',
    });
  };
}

const resumo = (r) => [
  r.zerarRD && 'perde as RD',
  r.removerImunidades && 'perde as imunidades a dano',
  r.vulneravelA.length && `fica vulnerável a ${r.vulneravelA.join(', ')}`,
  r.defesa && `Defesa ${sinal(r.defesa)}`,
  r.pvPerdidos > 0 && `perde ${r.pvPerdidos} PV`,
].filter(Boolean).join(', ');

export default function Enigma({ a, editando, mudar }) {
  const alternar = useAlternarEnigma(a);
  const { telaSegura } = useArquivo();
  const { enigma } = a;
  const { aoResolver } = enigma;
  const sis = obterSistema(a.sistema);
  const set = (m, marca) => mudar((x) => ({ ...x, enigma: { ...x.enigma, ...m } }), marca);
  const setR = (m, marca) => set({ aoResolver: { ...aoResolver, ...m } }, marca);

  if ((!enigma.existe && !editando) || telaSegura) return null;
  const ativo = enigma.existe && !enigma.resolvido;
  const Icone = ativo ? LockKeyhole : LockKeyholeOpen;

  return (
    <section
      className={`border p-3 sm:p-4 ${ativo ? 'enigma-ativo border-ambar' : 'border-fosforo/40 bg-painel'}`}
      style={ativo ? { boxShadow: '0 0 22px rgba(255,176,0,.16)' } : undefined}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className={`glitch flex items-center gap-2 font-crt text-2xl leading-none ${ativo ? 'text-ambar' : 'text-fosforo'}`}>
          <TriangleAlert size={18} aria-hidden /> Enigma de Medo
        </h2>
        {editando && <Marcar rotulo="Possui enigma" valor={enigma.existe} aoMudar={(v) => set({ existe: v })} />}
      </div>

      {enigma.existe && (
        <>
          {editando
            ? <Area rotulo="Condição ou gatilho para resolver" linhas={4} valor={enigma.texto} aoMudar={(v) => set({ texto: v }, 'enigma')} />
            : <p className={`whitespace-pre-line text-sm ${ativo ? '' : 'text-oliva'}`}>{enigma.texto || 'Condição ainda não escrita.'}</p>}

          <button className={`btn mt-3 min-h-[44px] w-full ${ativo ? 'btn-ambar' : 'border-fosforo text-fosforo'}`} aria-pressed={enigma.resolvido} onClick={alternar}>
            <Icone size={16} />
            {ativo ? 'ATIVO / IMUNE' : 'RESOLVIDO / VULNERÁVEL'}
            <span className="font-normal">({ativo ? 'marcar resolvido' : 'reativar'})</span>
          </button>
          {!editando && aoResolver.aplicar && resumo(aoResolver) && (
            <p className="mt-2 text-[13px] text-oliva">{ativo ? 'Ao resolver: ' : 'Aplicado: '}{resumo(aoResolver)}.</p>
          )}
          {!editando && ativo && enigma.imuneEnquantoAtivo && <p className="mt-2 text-[13px] text-ambar">Imune a todo dano enquanto estiver ativo.</p>}

          {editando && (
            <div className="mt-3 space-y-1 border-t border-borda pt-3">
              <Marcar rotulo="Imune a todo dano enquanto ativo" valor={enigma.imuneEnquantoAtivo} aoMudar={(v) => set({ imuneEnquantoAtivo: v })} />
              <Marcar rotulo="Aplicar mudanças automaticamente ao resolver" valor={aoResolver.aplicar} aoMudar={(v) => setR({ aplicar: v })} />
              {aoResolver.aplicar && (
                <div className="space-y-2 pl-6">
                  <Marcar rotulo="Zerar resistências a dano" valor={aoResolver.zerarRD} aoMudar={(v) => setR({ zerarRD: v })} />
                  <Marcar rotulo="Remover imunidades a dano" valor={aoResolver.removerImunidades} aoMudar={(v) => setR({ removerImunidades: v })} />
                  <div className="grid grid-cols-2 gap-3">
                    <Numero rotulo="Ajuste na Defesa" min={-99} max={99} valor={aoResolver.defesa} aoMudar={(v) => setR({ defesa: v }, 'enigma-def')} />
                    <Numero rotulo="PV perdidos" min={0} max={99999} valor={aoResolver.pvPerdidos} aoMudar={(v) => setR({ pvPerdidos: v }, 'enigma-pv')} />
                  </div>
                  <Painel className="!bg-fundo2 !p-2">
                    <p className="rotulo">Fica vulnerável a</p>
                    <div className="flex flex-wrap gap-1.5">
                      {sis.tiposDeDano.map((t) => {
                        const on = aoResolver.vulneravelA.includes(t);
                        return (
                          <button key={t} aria-pressed={on} className={`btn min-h-[32px] px-2 font-normal ${on ? 'btn-ambar' : ''}`}
                            onClick={() => setR({ vulneravelA: on ? aoResolver.vulneravelA.filter((x) => x !== t) : [...aoResolver.vulneravelA, t] })}>{t}</button>
                        );
                      })}
                    </div>
                  </Painel>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
