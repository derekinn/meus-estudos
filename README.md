# Meus Estudos

Trilha de C# e .NET, de júnior a pleno, com correção de código no próprio navegador.

**Site:** https://meus-estudos-one.vercel.app

## O que tem

- **Trilha** com 24 temas em 6 áreas. Cada tema tem quatro etapas: ler, responder, praticar e explicar.
- **52 desafios**, 23 fáceis e 29 médios: 40 de C# e 12 de SQL. Boa parte se baseia em problemas do LeetCode, com enunciado reescrito em português e link para o original.
- **Correção automática**: compila o C#, roda os testes, estima como o tempo cresce e comenta o código.
- **Simulado**, **revisão espaçada** (3, 7, 21 e 60 dias) e **progresso** salvo no navegador, com exportação.

## Como a correção funciona

| Pasta | Papel |
|---|---|
| `runner/` | Projeto .NET 10 compilado para WebAssembly. Usa o Roslyn para compilar e analisar o código do aluno. |
| `public/runner/` | O resultado compilado. O GitHub Actions gera de novo quando `runner/` muda. |
| `public/runner/worker.js` | Roda o corretor em um Web Worker. Se o código entrar em laço infinito, o worker é encerrado. |
| `src/lib/sql.ts` | Roda as consultas em SQLite no navegador, em dois bancos: o da tela e um oculto. |

A nota soma 60 pontos pelos testes, 25 por eficiência e 15 por clareza.

Nada é enviado para servidor: o código do aluno roda só no navegador dele.

## Rodar

```bash
npm install
npm run dev
```

## Testar

```bash
npm run testar            # conteúdo, C# e build (precisa do SDK do .NET 10)
npm run conferir:links    # confere se vídeos, artigos e problemas ainda existem
```

`runner-testes/solucoes/` guarda uma solução de referência por desafio. O teste exige que ela passe em todos os casos e que o código inicial falhe.

## Adicionar um desafio

1. Inclua o desafio em `src/dados/desafios-csharp.ts`, com pelo menos um caso além dos visíveis.
2. Crie `runner-testes/solucoes/<id>.cs`.
3. Rode `npm run testar`.

## Visual

Uma cor, uma coluna e uma ação principal por tela. A primeira versão, com tema de estrada, está no ramo `versao-estrada`.
