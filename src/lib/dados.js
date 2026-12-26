// Motor de dados: sem React e sem regra de interface, fácil de testar e reaproveitar.

export function d(faces) {
  const limite = Math.floor(0x100000000 / faces) * faces;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limite);
  return (buf[0] % faces) + 1;
}

const MAX_DADOS = 200;
export const sinal = (n) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
const limpar = (t) => String(t ?? '').replace(/[−–]/g, '-');

/** Teste de d20: rola `qtd` e mantém o maior ou o menor. `mod` soma/subtrai dados (+O / −O). */
export function rolarTeste({ qtd, manter = 'maior', bonus = 0 }, mod = 0) {
  // Converte para uma escala única: 1 = 1d20, 0 = 2d20 menor, −1 = 3d20 menor...
  let n = (manter === 'maior' ? qtd : 2 - qtd) + mod;
  const modo = n > 0 ? 'maior' : 'menor';
  n = Math.min(n > 0 ? n : 2 - n, MAX_DADOS);
  const dados = Array.from({ length: n }, () => d(20));
  const natural = modo === 'maior' ? Math.max(...dados) : Math.min(...dados);
  return { dados, natural, manter: modo, bonus, total: natural + bonus, formula: `${n}d20${n > 1 && modo === 'menor' ? ' (menor)' : ''}${bonus ? sinal(bonus) : ''}` };
}

/** "2d20+20" → { qtd, manter, bonus }. "-2d20+5" usa o menor dado. */
export function lerTeste(texto) {
  const t = limpar(texto).replace(/\s/g, '').toLowerCase();
  const m = t.match(/^([+-]?)(\d*)d20((?:[+-]\d+)*)$/);
  if (!m) return null;
  const qtd = Number(m[2] || 1);
  if (qtd > MAX_DADOS) return null;
  const bonus = (m[3].match(/[+-]\d+/g) ?? []).reduce((s, x) => s + Number(x), 0);
  if (qtd === 0) return { qtd: 2, manter: 'menor', bonus };
  return { qtd, manter: m[1] === '-' ? 'menor' : 'maior', bonus };
}

/** "3d10+12 Corte + 2d6 Sangue" → partes por tipo. Retorna null se não for válido. */
export function lerDano(texto) {
  const t = limpar(texto).trim();
  if (!t) return null;
  const re = /\s*([+-]?)\s*(?:(\d*)d(\d+)|(\d+)|([\p{L}][\p{L}\s/]*?)(?=\s*(?:[+-]|\d|$)))/uy;
  const partes = [];
  let termos = [];
  let pos = 0;
  while (pos < t.length) {
    re.lastIndex = pos;
    const m = re.exec(t);
    if (!m || m[0].length === 0) return null;
    pos = re.lastIndex;
    const s = m[1] === '-' ? -1 : 1;
    if (m[3]) {
      const qtd = Number(m[2] || 1);
      const faces = Number(m[3]);
      if (qtd > MAX_DADOS || faces < 1 || faces > 1000) return null;
      termos.push({ s, qtd, faces });
    } else if (m[4]) termos.push({ s, fixo: Number(m[4]) });
    else {
      if (!termos.length) return null;
      partes.push({ tipo: m[5].trim().replace(/^de\s+/i, ''), termos });
      termos = [];
    }
  }
  if (termos.length) partes.push({ tipo: '', termos });
  return partes;
}

/** Rola dano. No crítico, multiplica só o primeiro grupo de dados (bônus e dados extras não). */
export function rolarDano(texto, multiplicador = 1) {
  const lidas = lerDano(texto);
  if (!lidas) return null;
  let primeiro = true;
  const partes = lidas.map(({ tipo, termos }) => {
    let total = 0;
    const pedacos = termos.map((x, i) => {
      const op = x.s < 0 ? ' − ' : i ? ' + ' : '';
      if (x.fixo !== undefined) { total += x.s * x.fixo; return `${op}${x.fixo}`; }
      const qtd = Math.min(x.qtd * (primeiro ? multiplicador : 1), MAX_DADOS * 10);
      primeiro = false;
      const dados = Array.from({ length: qtd }, () => d(x.faces));
      total += x.s * dados.reduce((a, b) => a + b, 0);
      return `${op}${qtd}d${x.faces} [${dados.join(', ')}]`;
    });
    return { tipo, total: Math.max(0, total), texto: pedacos.join('') };
  });
  return { partes, total: partes.reduce((a, p) => a + p.total, 0) };
}

/** "18/x3", "x3", "19" → { margem, mult } */
export function lerCritico(texto) {
  const t = String(texto ?? '').toLowerCase();
  const mult = t.match(/x\s*(\d+)/);
  const margem = t.replace(/x\s*\d+/, '').match(/\d+/);
  return { margem: margem ? Number(margem[0]) : 20, mult: mult ? Math.max(1, Number(mult[1])) : 2 };
}

/** Rolador livre: Nd20 sozinho é teste (fica o maior) quando `d20Teste`; o resto é soma. */
export function rolarLivre(texto, d20Teste, mod = 0) {
  const teste = d20Teste && lerTeste(texto);
  if (teste) return { tipo: 'teste', ...rolarTeste(teste, mod) };
  const r = rolarDano(texto);
  return r && { tipo: 'soma', ...r };
}
