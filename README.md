# Estruturas de Dados e Algoritmos em Java 25 (React + Vite)

Tutorial interactivo: 32 módulos, visualizadores passo a passo, casos reais, 53 exercícios de entrevista com o raciocínio até à solução, quizzes e um laboratório Java com testes.

## Executar o tutorial
```bash
npm install
npm run dev          # desenvolvimento
npm run build        # gera snippets, verifica tipos e compila
npm run verificar    # valida conteúdo (refs de código, quizzes, fontes)
```

## Laboratório Java (`laboratorio/`)
Todo o código Java mostrado no tutorial é extraído de `laboratorio/src/main/java/eda/` entre as marcas `// >>> Nome` e `// <<<` por `scripts/gerar-snippets.mjs`. Por isso o que lês compila e tem testes (`EstruturasTest.java` e `MaisTest.java` em `src/test/java/eda/`, 36 testes).
```bash
cd laboratorio && mvn test        # JDK 25 + Maven; o pom usa release 25
```
O código usa apenas funcionalidades até Java 21 (records, `getLast()`, threads virtuais), compatível com Java 25.

## Estrutura
- `src/content/mNN-*.ts` — módulos (tipos em `src/types.ts`)
- `src/content/glossario.ts` — termos do glossário, cada um ligado a ids de módulos (validado por `npm run verificar`)
- `src/pages/` — Início, Módulo (com índice «Nesta página»), Glossário (`#/glossario`) e Playground (`#/playground`, aceita os teus dados e guarda-os no endereço)
- `src/components/Search.tsx` — pesquisa global (`⌘K`, `Ctrl+K` ou `/`) sobre módulos, secções e termos
- `src/viz/` — geradores de frames e componente `Visualizer`
- `src/data/snippets.ts` — GERADO, não editar
- Progresso e tema em `localStorage`; rotas com `HashRouter`.

Copyright 2026, Feito por Xavier Francisco
# Estruturas-Dados-Java-25
# Estruturas-Dados-Java-25
