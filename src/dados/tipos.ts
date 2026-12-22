export type Nivel = 'facil' | 'medio';
export type Classe = 'constante' | 'linear' | 'quadratica' | 'cubica';
export type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

export interface Caso {
  args: Json[];
  esperado: Json;
  ops?: string[];
}

interface Base {
  id: string;
  titulo: string;
  nivel: Nivel;
  assunto: string;
  /** Tema da trilha ligado a este desafio. */
  tema: string;
  leetcode?: { numero: number; slug: string; nome: string };
  enunciado: string[];
  dicas: [string, string, string];
  reflexao: string;
}

export interface DesafioCSharp extends Base {
  tipo: 'csharp';
  /** Vídeo do NeetCode que explica o problema no LeetCode. */
  video?: string;
  classe?: string;
  metodo?: string;
  operacoes?: boolean;
  inicial: string;
  casos: Caso[];
  visiveis: number;
  comparar?: 'exato' | 'conjunto' | 'grupos';
  mutacao?: boolean;
  limiteMs?: number;
  escala?: string;
  meta?: Classe;
}

export interface DesafioSql extends Base {
  tipo: 'sql';
  colunas: string[];
  ordemImporta: boolean;
  solucao: string;
}

export type Desafio = DesafioCSharp | DesafioSql;

export interface Fonte {
  tipo: 'docs' | 'video' | 'artigo' | 'livro';
  titulo: string;
  autor: string;
  idioma: 'pt' | 'en';
  url: string;
}

export interface Pergunta {
  p: string;
  o: string[];
  /** Posição da resposta certa em `o`. */
  c: number;
  e: string;
}

export interface Tema {
  id: string;
  nome: string;
  resumo: string;
  secoes: { titulo: string; texto: string[]; codigo?: string; linguagem?: 'csharp' | 'sql' | 'shell' }[];
  armadilha: string;
  pratica: string;
  entrevista: string;
  fontes: Fonte[];
  quiz: Pergunta[];
}

export interface Area {
  id: string;
  nome: string;
  cor: string;
  temas: Tema[];
}
