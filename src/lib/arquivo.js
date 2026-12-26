import { normalizarDados } from './wiki.js';

// Mesma chave da primeira versão: as fichas antigas continuam aparecendo.
export const CHAVE = 'arquivo-de-ameacas:v1';

export function lerSalvo(texto) {
  try {
    const bruto = JSON.parse(texto);
    if (!bruto || !Array.isArray(bruto.ameacas)) return null;
    return {
      dados: normalizarDados(bruto),
      log: (Array.isArray(bruto.log) ? bruto.log : []).filter((x) => x && x.id && typeof x.titulo === 'string'),
      vhs: bruto.vhs !== false,
      telaSegura: bruto.telaSegura === true,
    };
  } catch {
    return null;
  }
}

export function carregar() {
  try { return lerSalvo(localStorage.getItem(CHAVE)); } catch { return null; }
}

// As fichas continuam gravadas em `ameacas`, o nome usado desde a primeira versão.
const empacotar = ({ fichas, ...resto }) => ({ ameacas: fichas, ...resto });

export function salvar({ dados, log, vhs, telaSegura }) {
  try {
    const texto = JSON.stringify({ versao: 2, ...empacotar(dados), log, vhs, telaSegura });
    if (localStorage.getItem(CHAVE) !== texto) localStorage.setItem(CHAVE, texto);
    return true;
  } catch {
    return false;
  }
}

/** Espaço usado, em MB. Os navegadores guardam textos com 2 bytes por letra e param perto de 10 MB. */
export function espacoUsado() {
  try { return ((localStorage.getItem(CHAVE)?.length ?? 0) * 2) / 1048576; } catch { return 0; }
}

export const paraJSON = (dados) => JSON.stringify({ formato: 'arquivo-de-ameacas', versao: 2, ...empacotar(dados) }, null, 2);

/** Aceita o backup completo, exportações antigas, uma lista de fichas ou uma ficha só. */
export function lerJSON(texto) {
  let dado;
  try { dado = JSON.parse(texto); } catch { throw new Error('Isto não é um JSON válido. Confira se o texto foi copiado inteiro.'); }
  const pacote = Array.isArray(dado) ? { ameacas: dado }
    : dado && ['ameacas', 'fichas', 'locais', 'evidencias', 'eventos'].some((k) => Array.isArray(dado[k])) ? dado
      : typeof dado?.nome === 'string' ? { ameacas: [dado] } : null;
  const dados = pacote && normalizarDados(pacote);
  if (!dados || !['fichas', 'locais', 'evidencias', 'eventos', 'revelacoes', 'relogios'].some((k) => dados[k].length)) throw new Error('Nenhum registro encontrado neste arquivo.');
  return dados;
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
export async function imagemParaDataURL(arquivo, lado = 640) {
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
