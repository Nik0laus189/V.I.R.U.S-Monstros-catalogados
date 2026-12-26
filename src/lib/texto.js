export const semAcento = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Contém todos os termos da busca, em qualquer ordem e sem diferenciar acentos. */
export function combina(texto, busca) {
  const alvo = semAcento(texto);
  return semAcento(busca).split(/\s+/).filter(Boolean).every((t) => alvo.includes(t));
}

export const nomeDeArquivo = (t) => semAcento(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'registro';
export const plural = (n, um, varios = `${um}s`) => `${n} ${n === 1 ? um : varios}`;

/** Extrai um trecho em volta do primeiro termo encontrado. */
export function trecho(texto, busca, raio = 45) {
  const termo = semAcento(busca).split(/\s+/).filter(Boolean).find((t) => semAcento(texto).includes(t));
  if (!termo) return '';
  const i = semAcento(texto).indexOf(termo);
  const ini = Math.max(0, i - raio);
  const fim = Math.min(texto.length, i + termo.length + raio);
  return `${ini ? '…' : ''}${texto.slice(ini, fim).replace(/\s+/g, ' ').trim()}${fim < texto.length ? '…' : ''}`;
}

/** "12/03/2018", "03/2018", "1987", "2018-03-12" → número ordenável, ou null. */
export function valorDaData(texto) {
  const t = String(texto ?? '').trim();
  let m;
  if ((m = t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return +m[1] * 10000 + +m[2] * 100 + +m[3];
  if ((m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return +m[3] * 10000 + +m[2] * 100 + +m[1];
  if ((m = t.match(/(\d{1,2})\/(\d{4})/))) return +m[2] * 10000 + +m[1] * 100;
  if ((m = t.match(/\b(\d{4})\b/))) return +m[1] * 10000;
  return null;
}
