import { obterSistema } from '../sistemas/index.js';
import { corElemento, faixaVD } from '../lib/modelo.js';
import { tipoFicha } from '../lib/wiki.js';
import { Selo } from './ui.jsx';

export function SelosAmeaca({ a, curto, tipo }) {
  const sis = obterSistema(a.sistema);
  const t = tipoFicha(a.tipo);
  return (
    <>
      {tipo && <Selo cor={t.cor}>{t.curto}</Selo>}
      {a.tipo === 'agente' ? <Selo cor="#5cc8ff">NEX {a.agente.nex}%</Selo> : !a.modoRapido && <Selo cor={faixaVD(sis, a.vd).cor}>VD {a.vd}</Selo>}
      {a.elemento && <Selo cor={corElemento(sis, a.elemento)}>{a.elemento}</Selo>}
      {!curto && a.elementoSecundario && <Selo cor={corElemento(sis, a.elementoSecundario)}>{a.elementoSecundario}</Selo>}
    </>
  );
}
