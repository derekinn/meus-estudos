import { dados, linguagem } from './trilha-1.ts';
import { testes, web } from './trilha-2.ts';
import { design, entrega } from './trilha-3.ts';
import { desafiosCSharp } from './desafios-csharp.ts';
import { desafiosSql } from './desafios-sql.ts';
import type { Area, Desafio, Tema } from './tipos.ts';

export const areas: Area[] = [linguagem, dados, web, testes, design, entrega];
export const temas: (Tema & { area: Area })[] = areas.flatMap((area) =>
  area.temas.map((t) => ({ ...t, area })),
);
export const temaPorId = new Map(temas.map((t) => [t.id, t]));

const ordem = { facil: 0, medio: 1 };
export const desafios: Desafio[] = [...desafiosCSharp, ...desafiosSql].sort((a, b) => ordem[a.nivel] - ordem[b.nivel]);
export const desafioPorId = new Map(desafios.map((d) => [d.id, d]));
