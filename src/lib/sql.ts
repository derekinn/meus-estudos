import type { Database, SqlJsStatic } from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import { dadosOcultos, dadosVisiveis, esquema } from '../dados/desafios-sql.ts';
import type { DesafioSql } from '../dados/tipos.ts';

export type Tabela = { colunas: string[]; linhas: (string | number | null)[][] };
export type ResultadoSql =
  | { fase: 'erro'; mensagem: string }
  | { fase: 'testes'; obtido: Tabela; esperado: Tabela; visivel: boolean; oculto: boolean; motivo?: string; avisos: string[] };

let motor: Promise<SqlJsStatic> | null = null;
const carregar = () => (motor ??= import('sql.js').then((m) => m.default({ locateFile: () => wasm })).catch((e) => { motor = null; throw e; }));

const executar = (db: Database, sql: string): Tabela => {
  const r = db.exec(sql).at(-1);
  return { colunas: r?.columns ?? [], linhas: (r?.values ?? []) as Tabela['linhas'] };
};
const abrir = async (dados: string) => { const db = new (await carregar()).Database(); db.run(esquema + dados); return db; };

export async function tabelas(): Promise<Record<string, Tabela>> {
  const db = await abrir(dadosVisiveis);
  const saida = Object.fromEntries(['Departamentos', 'Funcionarios', 'HorasExtras'].map((t) => [t, executar(db, `SELECT * FROM ${t}`)]));
  db.close();
  return saida;
}

function comparar(a: Tabela, b: Tabela, ordem: boolean): string | undefined {
  if (!a.colunas.length) return 'Sua consulta não devolveu nenhuma linha.';
  if (a.colunas.length !== b.colunas.length) return `São esperadas ${b.colunas.length} coluna(s), e a sua consulta devolve ${a.colunas.length}.`;
  if (a.linhas.length !== b.linhas.length) return `São esperadas ${b.linhas.length} linha(s), e a sua consulta devolve ${a.linhas.length}.`;
  const texto = (t: Tabela) => t.linhas.map((l) => JSON.stringify(l.map((v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))));
  const [x, y] = [texto(a), texto(b)];
  if (JSON.stringify([...x].sort()) !== JSON.stringify([...y].sort())) return 'A quantidade está certa, mas alguns valores são diferentes.';
  if (ordem && JSON.stringify(x) !== JSON.stringify(y)) return 'Os dados estão certos, mas fora da ordem pedida.';
}

function avisosDe(sql: string) {
  const avisos: string[] = [];
  if (/select\s+(\w+\.)?\*/i.test(sql)) avisos.push('SELECT * traz colunas que ninguém pediu e quebra quando a tabela muda. Liste só o que precisa.');
  if (/not\s+in\s*\(\s*select/i.test(sql)) avisos.push('NOT IN com subconsulta devolve zero linhas se houver um NULL na lista. NOT EXISTS não tem esse problema.');
  if (/from\s+\w+(\s+\w+)?\s*,\s*\w+/i.test(sql)) avisos.push('Tabelas separadas por vírgula escondem a junção. JOIN com ON deixa a ligação clara.');
  return avisos;
}

const traduzir = (m: string) =>
  m.replace(/^near "(.+)": syntax error$/, 'Erro de sintaxe perto de "$1".').replace(/^no such column: (.+)$/, 'A coluna $1 não existe.')
    .replace(/^no such table: (.+)$/, 'A tabela $1 não existe.').replace(/^ambiguous column name: (.+)$/, 'A coluna $1 existe em mais de uma tabela. Diga de qual, usando o apelido.')
    .replace(/^incomplete input$/, 'A consulta está incompleta.').replace(/^misuse of window function (.+)$/, 'A função de janela $1 não pode ser usada nesse lugar.');

export async function avaliarSql(d: DesafioSql, sql: string): Promise<ResultadoSql> {
  if (!/^\s*(--[^\n]*\n\s*)*(select|with)\b/i.test(sql)) return { fase: 'erro', mensagem: 'Escreva uma consulta que comece com SELECT ou WITH.' };
  let visivel: Database | undefined, oculto: Database | undefined;
  try {
    [visivel, oculto] = await Promise.all([abrir(dadosVisiveis), abrir(dadosOcultos)]);
    const esperado = { ...executar(visivel, d.solucao), colunas: d.colunas };
    const esperadoOculto = { ...executar(oculto, d.solucao), colunas: d.colunas };
    const obtido = executar(visivel, sql);
    const motivo = comparar(obtido, esperado, d.ordemImporta);
    const motivoOculto = comparar(executar(oculto, sql), esperadoOculto, d.ordemImporta);
    return { fase: 'testes', obtido, esperado, visivel: !motivo, oculto: !motivoOculto, motivo: motivo ?? motivoOculto, avisos: avisosDe(sql) };
  } catch (e) {
    const mensagem = traduzir(e instanceof Error ? e.message : String(e));
    const tsql = /\btop\s*\(?\s*\d/i.test(sql) ? ' Aqui o banco é SQLite: no lugar de TOP, use LIMIT no fim da consulta.'
      : /\bisnull\s*\(/i.test(sql) ? ' Aqui o banco é SQLite: no lugar de ISNULL, use COALESCE, que também funciona no SQL Server.' : '';
    return { fase: 'erro', mensagem: mensagem + tsql };
  } finally { visivel?.close(); oculto?.close(); }
}
