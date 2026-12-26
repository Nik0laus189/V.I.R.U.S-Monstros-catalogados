# Arquivo de ameaças

Fichas de monstros e ameaças para Ordem Paranormal RPG. React 18, Tailwind CSS 3, Lucide e Vite.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/index.html, um arquivo só, que abre direto no navegador
```

## Estrutura

- `src/sistemas/`: regras e listas de cada sistema (atributos, elementos, danos, condições, perícias, faixas de VD) e as fichas de exemplo
- `src/lib/dados.js`: motor de rolagem
- `src/lib/modelo.js`: formato da ficha, valores derivados (fase, enigma, condições), cálculo de dano
- `src/lib/arquivo.js`: localStorage, importação, exportação e retratos
- `src/estado/`: estado global, histórico de desfazer e log
- `src/componentes/`: interface

## Adicionar outro sistema

Copie `src/sistemas/ordemParanormal.js`, ajuste as listas e a função `dadosDoAtributo`, e registre em `src/sistemas/index.js`.
As fichas guardam o sistema no campo `sistema`. Os testes usam d20 mantendo o maior ou o menor; sistemas com outra mecânica
precisam também de uma função própria em `src/lib/dados.js`.

O multiplicador de vulnerabilidade fica em `multiplicadorVulnerabilidade`, e as faixas de VD em `faixasVD`.
