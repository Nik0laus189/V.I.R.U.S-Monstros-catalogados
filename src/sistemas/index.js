import ordemParanormal from './ordemParanormal.js';

// Registro de sistemas. Cada ameaça guarda o id do seu sistema em `ameaca.sistema`.
export const SISTEMAS = { [ordemParanormal.id]: ordemParanormal };
export const SISTEMA_PADRAO = ordemParanormal.id;

export const obterSistema = (id) => SISTEMAS[id] ?? SISTEMAS[SISTEMA_PADRAO];
