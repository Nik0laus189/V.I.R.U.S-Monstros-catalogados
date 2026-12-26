import { normalizar } from './modelo.js';

const CHAVE = 'arquivo-de-ameacas:v1';

export function carregar() {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE));
    if (!bruto || !Array.isArray(bruto.ameacas)) return null;
    return { ...bruto, ameacas: bruto.ameacas.map(normalizar) };
  } catch {
    return null;
  }
}

export function salvar(estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export const paraJSON = (ameacas) => JSON.stringify({ formato: 'arquivo-de-ameacas', versao: 1, ameacas }, null, 2);

/** Aceita o pacote exportado, uma lista de fichas ou uma ficha só. Lança Error com texto legível. */
export function lerJSON(texto) {
  let dado;
  try { dado = JSON.parse(texto); } catch { throw new Error('Isto não é um JSON válido. Confira se o texto foi copiado inteiro.'); }
  const lista = Array.isArray(dado) ? dado : Array.isArray(dado?.ameacas) ? dado.ameacas : [dado];
  const fichas = lista.filter((x) => x && typeof x === 'object' && typeof x.nome === 'string');
  if (!fichas.length) throw new Error('Nenhuma ficha de ameaça encontrada neste arquivo.');
  return fichas.map(normalizar);
}

/** Salva um arquivo. Dentro do claude.ai usa a API da página; fora dele, um link comum. */
export async function baixar(nome, texto) {
  if (window.claude?.use) {
    const downloads = await Promise.race([
      window.claude.use('downloads').catch(() => null),
      new Promise((ok) => setTimeout(() => ok(null), 4000)),
    ]);
    if (!downloads) throw new Error('sem download');
    await downloads.save({ filename: nome, data: texto });
    return;
  }
  const url = URL.createObjectURL(new Blob([texto], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Reduz a imagem enviada para caber com folga no localStorage. */
export async function imagemParaDataURL(arquivo, lado = 560) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const escala = Math.min(1, lado / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * escala));
    c.height = Math.max(1, Math.round(img.height * escala));
    const g = c.getContext('2d');
    g.fillStyle = '#050a06';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}
