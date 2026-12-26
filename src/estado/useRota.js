import { useEffect, useState } from 'react';

// Endereços simples (#painel, #ficha-abc): o botão Voltar do navegador funciona e dá para favoritar um registro.
const TELAS = ['painel', 'fichas', 'locais', 'evidencias', 'cronologia', 'pistas', 'mural', 'combate'];
const MODULO = { ficha: 'fichas', local: 'locais', evidencia: 'evidencias', evento: 'cronologia' };

export function lerRota(hash) {
  const h = hash.replace(/^#/, '');
  const m = h.match(/^(ficha|local|evidencia|evento)-(.+)$/);
  if (m) return { tela: MODULO[m[1]], tipo: m[1], id: m[2] };
  return { tela: TELAS.includes(h) ? h : 'painel', tipo: null, id: null };
}

export const irPara = (rota) => { window.location.hash = rota; };

export function useRota() {
  const [rota, setRota] = useState(() => lerRota(window.location.hash));
  useEffect(() => {
    const mudou = () => { setRota(lerRota(window.location.hash)); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', mudou);
    return () => window.removeEventListener('hashchange', mudou);
  }, []);
  return rota;
}
