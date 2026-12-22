// Confere o conteudo: ids, respostas dos testes, ligacoes e as solucoes de SQL.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { areas, desafios, temaPorId, temas } from '../src/dados/index.ts';
import { dadosOcultos, dadosVisiveis, desafiosSql, esquema } from '../src/dados/desafios-sql.ts';
import { biblioteca } from '../src/dados/fontes.ts';

const erros: string[] = [];
const exigir = (ok: unknown, msg: string) => { if (!ok) erros.push(msg); };

exigir(areas.length === 6 && temas.length === 24, 'deveriam ser 6 areas e 24 temas');
exigir(temaPorId.size === temas.length, 'tema com id repetido');
exigir(new Set(desafios.map((d) => d.id)).size === desafios.length, 'desafio com id repetido');

const posicoes = [0, 0, 0, 0];
for (const t of temas) {
  exigir(t.quiz.length >= 4, `${t.id}: menos de 4 perguntas`);
  exigir(t.fontes.length >= 3, `${t.id}: menos de 3 fontes`);
  exigir(t.fontes.some((f) => f.tipo === 'docs') || t.id === 'git', `${t.id}: sem documentacao oficial`);
  for (const q of t.quiz) {
    exigir(q.o.length === 4 && new Set(q.o).size === 4, `${t.id}: opcoes repetidas em "${q.p}"`);
    exigir(q.c >= 0 && q.c < 4, `${t.id}: resposta fora do intervalo em "${q.p}"`);
    posicoes[q.c]++;
  }
}
for (const d of desafios) {
  exigir(temaPorId.has(d.tema), `${d.id}: tema ${d.tema} nao existe`);
  exigir(d.dicas.length === 3, `${d.id}: faltam dicas`);
  if (d.tipo === 'csharp') exigir(d.casos.length > d.visiveis, `${d.id}: sem caso oculto`);
}
for (const f of [...temas.flatMap((t) => t.fontes), ...biblioteca.flatMap((b) => b.itens)]) {
  exigir(f.titulo && f.autor && f.url.startsWith('https://'), `fonte incompleta: ${JSON.stringify(f)}`);
}

const initSqlJs = createRequire(import.meta.url)('sql.js');
const SQL = await initSqlJs({ wasmBinary: readFileSync(new URL('../node_modules/sql.js/dist/sql-wasm.wasm', import.meta.url)) });
for (const d of desafiosSql) {
  const linhas = [dadosVisiveis, dadosOcultos].map((dados) => {
    const db = new SQL.Database();
    db.run(esquema + dados);
    const r = db.exec(d.solucao)[0];
    db.close();
    return r;
  });
  exigir(linhas.every((r) => r?.values.length > 0), `${d.id}: solucao sem linhas`);
  exigir(linhas.every((r) => r?.columns.length === d.colunas.length), `${d.id}: numero de colunas diferente`);
  exigir(JSON.stringify(linhas[0]?.values) !== JSON.stringify(linhas[1]?.values), `${d.id}: os dois conjuntos dao a mesma resposta`);
  if (process.argv.includes('-v')) console.log(d.id, JSON.stringify(linhas[0]?.values), '|', JSON.stringify(linhas[1]?.values));
}

if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log(`Conteudo ok: ${temas.length} temas, ${temas.flatMap((t) => t.quiz).length} perguntas, ${desafios.length} desafios (${desafiosSql.length} de SQL). Respostas por posicao: ${posicoes.join(', ')}.`);
