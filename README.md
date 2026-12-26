# Arquivo de ameaças

Central do mestre e wiki de campanha para Ordem Paranormal RPG. React 18, Tailwind CSS 3, Lucide e Vite.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera docs/index.html, um arquivo só, que abre direto no navegador
```

No GitHub Pages, publique a branch `main`, pasta `/docs`.

## Estrutura

- `src/sistemas/`: regras e listas de cada sistema, tabelas de improviso e o caso de exemplo
- `src/lib/dados.js`: motor de rolagem
- `src/lib/modelo.js`: formato da ficha, valores derivados (fase, enigma, condições), cálculo de dano
- `src/lib/wiki.js`: locais, evidências, eventos, pistas, vínculos, busca, importação e cronologia
- `src/lib/arquivo.js`: localStorage, JSON e imagens
- `src/estado/`: estado global, histórico de desfazer, log e endereço da página
- `src/modulos/`: uma tela por módulo
- `src/componentes/`: peças de interface

## Dados

Tudo fica no `localStorage`, na chave `arquivo-de-ameacas:v1`, a mesma da primeira versão. Fichas e backups antigos são
convertidos ao abrir. Um vínculo é guardado uma vez só e aparece nos dois registros.

## Adicionar outro sistema

Copie `src/sistemas/ordemParanormal.js`, ajuste as listas e a função `dadosDoAtributo`, e registre em `src/sistemas/index.js`:
ele passa a aparecer no seletor do topo. Falta então ligar o seletor à criação de fichas (`novaFicha`, em `src/lib/wiki.js`).
Os testes usam d20 mantendo o maior ou o menor; sistemas com outra mecânica precisam de uma função própria em `src/lib/dados.js`.
