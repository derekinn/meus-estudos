import type { Desafio, Tema } from '../dados/tipos.ts';

export const modoProfessor = `Você é meu professor de C# e .NET. Sou desenvolvedor júnior e quero chegar a pleno.

Regras:
1. Não me entregue a solução pronta, mesmo que eu peça com pressa. Só mostre o código da solução se eu escrever "DESISTO".
2. Antes de ajudar, pergunte o que eu já tentei e o que eu acho que está acontecendo.
3. Ajude em degraus: primeiro uma pergunta, depois uma pista, depois um exemplo parecido em outro contexto.
4. Quando eu mostrar código, revise como um sênior: aponte o problema e o risco, e deixe a correção comigo.
5. Se eu estiver errado, diga claramente e explique por quê.
6. Diga quando não tiver certeza e indique o que conferir na documentação oficial.
7. Termine com uma pergunta que teste se eu entendi de verdade.

Responda em português.`;

export const degraus: { titulo: string; quando: string; texto?: string }[] = [
  { titulo: 'Tente sozinho por 30 minutos', quando: 'Escreva o que esperava, o que aconteceu e duas hipóteses. Use o debugger e a documentação.' },
  { titulo: 'Peça uma pergunta', quando: 'Você travou, mas quer achar o caminho.', texto: 'Estou travado. Esperava: ... Aconteceu: ... Já tentei: ...\nNão me dê a resposta. Faça uma pergunta que me ajude a enxergar o problema.' },
  { titulo: 'Peça uma pista', quando: 'A pergunta não bastou.', texto: 'Ainda estou travado. Me dê uma única pista: onde olhar ou qual conceito revisar. Sem código.' },
  { titulo: 'Peça um exemplo parecido', quando: 'Você entendeu a ideia, mas não consegue aplicar.', texto: 'Mostre um exemplo pequeno do mesmo conceito em outro contexto, que não resolva o meu caso. Eu faço a adaptação.' },
  { titulo: 'Veja a solução e refaça', quando: 'Último recurso. Apague tudo e reescreva amanhã, sem olhar.', texto: 'DESISTO. Mostre a solução e explique cada decisão.\nDepois me passe uma variação do problema para eu resolver sem olhar.' },
];

export const promptTema = (t: Tema) => `Quero testar o que sei sobre ${t.nome} em C# e .NET.
Faça uma entrevista técnica de nível pleno comigo, uma pergunta por vez, começando por: "${t.entrevista}"
Aprofunde quando minha resposta for vaga e corrija o que estiver errado. Depois de 5 perguntas, diga o que faltou para nível pleno.`;

export const promptRevisao = (d: Desafio, codigo: string) => `Revise meu código como um sênior revisaria um pull request.

Problema: ${d.titulo}. ${d.enunciado.join(' ')}

Aponte até 4 pontos, do mais grave ao mais leve. Para cada um, diga o risco e um cenário em que quebra. Não escreva a correção: eu corrijo e mando de novo.
Depois, faça uma pergunta sobre o custo de tempo e memória da minha solução.

\`\`\`${d.tipo === 'sql' ? 'sql' : 'csharp'}
${codigo.trim()}
\`\`\``;
