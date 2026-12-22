// Gera runner-testes/casos.json, lido pelo teste em C#.
import { writeFileSync } from 'node:fs';
import { desafiosCSharp } from '../src/dados/desafios-csharp.ts';

writeFileSync(new URL('../runner-testes/casos.json', import.meta.url), JSON.stringify(desafiosCSharp, null, 1));
console.log(`${desafiosCSharp.length} desafios exportados.`);
