// Confere se as fontes existem. Vídeos passam pelo oEmbed do YouTube, que também devolve título e canal.
import { desafios, temas } from '../src/dados/index.ts';
import { biblioteca } from '../src/dados/fontes.ts';

const links = new Map<string, string>();
for (const f of [...biblioteca.flatMap((b) => b.itens), ...temas.flatMap((t) => t.fontes)]) links.set(f.url, `${f.titulo} | ${f.autor}`);
for (const d of desafios) {
  if (d.leetcode) links.set(`https://leetcode.com/problems/${d.leetcode.slug}/`, `${d.leetcode.numero} ${d.leetcode.nome} ${d.nivel}`);
  if (d.tipo === 'csharp' && d.video) links.set(`https://www.youtube.com/watch?v=${d.video}`, `${d.leetcode?.nome} | NeetCode`);
}

const cabecalhos = { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36', 'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.7' };
async function conferir(url: string): Promise<[boolean | null, string]> {
  const id = /youtube\.com\/watch\?v=([\w-]{11})/.exec(url)?.[1];
  const slug = /leetcode\.com\/problems\/([\w-]+)/.exec(url)?.[1];
  try {
    if (id) {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(20_000) });
      if (!r.ok) return [false, `HTTP ${r.status}`];
      const v = await r.json();
      return [true, `${v.title} | ${v.author_name}`];
    }
    if (slug) {
      const r = await fetch('https://leetcode.com/graphql', { method: 'POST', headers: { ...cabecalhos, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: 'query q($s:String!){question(titleSlug:$s){questionFrontendId title difficulty isPaidOnly}}', variables: { s: slug } }), signal: AbortSignal.timeout(20_000) });
      if (!r.ok) return [null, `LeetCode bloqueou a consulta (HTTP ${r.status})`];
      const q = (await r.json()).data?.question;
      return q ? [!q.isPaidOnly, `${q.questionFrontendId} ${q.title} ${q.difficulty}`] : [false, 'problema não existe'];
    }
    const r = await fetch(url, { headers: cabecalhos, redirect: 'follow', signal: AbortSignal.timeout(25_000) });
    if ([401, 403, 405, 429, 999].includes(r.status)) return [null, `o site recusa robôs (HTTP ${r.status})`];
    return [r.ok, r.url === url ? `HTTP ${r.status}` : `HTTP ${r.status}, foi para ${r.url}`];
  } catch (e) { return [false, String(e)]; }
}

const fila = [...links];
let ruins = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let item; (item = fila.shift()); ) {
    const [ok, detalhe] = await conferir(item[0]);
    if (ok === false) ruins++;
    console.log(`${ok === null ? '?    ' : ok ? 'ok   ' : 'RUIM '} ${item[0]}\n        ${item[1]}\n        ${detalhe}`);
  }
}));
console.log(`${links.size} links, ${ruins} com problema.`);
process.exit(ruins ? 1 : 0);
