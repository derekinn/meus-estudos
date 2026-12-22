import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Fonte, Pergunta } from '../dados/tipos.ts';
import type { ProgressoTema } from '../lib/progresso.ts';

export const NIVEIS = ['Não comecei', 'Estudei', 'Pratiquei', 'Explico sem ajuda'] as const;

/** O selo mostra o nível pela quantidade de faixas preenchidas, e não só pela cor. */
export function Nivel({ nivel }: { nivel: ProgressoTema['nivel'] }) {
  return <span className="nivel" data-n={nivel}><span aria-hidden="true"><i /><i /><i /></span>{NIVEIS[nivel]}</span>;
}

export function Dificuldade({ nivel }: { nivel: 'facil' | 'medio' }) {
  return <span className={`dificuldade ${nivel}`}>{nivel === 'facil' ? 'Fácil' : 'Médio'}</span>;
}

export function Copiar({ texto, children = 'Copiar' }: { texto: string; children?: ReactNode }) {
  const [estado, setEstado] = useState<'' | 'ok' | 'erro'>('');
  const relogio = useRef(0);
  useEffect(() => () => clearTimeout(relogio.current), []);
  return (
    <button className="botao claro" onClick={async () => {
      try { await navigator.clipboard.writeText(texto); setEstado('ok'); } catch { setEstado('erro'); }
      clearTimeout(relogio.current);
      relogio.current = window.setTimeout(() => setEstado(''), 2000);
    }}><span aria-live="polite">{estado === 'ok' ? 'Copiado' : estado === 'erro' ? 'Não deu para copiar' : children}</span></button>
  );
}

const REGRAS: Record<string, RegExp> = {
  csharp: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(\$?"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(abstract|as|async|await|base|bool|break|case|catch|class|const|continue|decimal|default|do|double|else|false|finally|for|foreach|get|if|in|int|interface|is|long|namespace|new|not|null|or|out|override|private|protected|public|readonly|record|ref|return|sealed|set|static|string|struct|switch|this|throw|true|try|using|var|virtual|void|when|while|with)\b|\b(\d[\d_.]*m?)\b/g,
  sql: /(--[^\n]*)|('(?:[^'])*')|\b(SELECT|FROM|WHERE|LEFT|INNER|JOIN|ON|GROUP|BY|ORDER|HAVING|AS|AND|OR|COUNT|SUM|OVER|PARTITION|ROW_NUMBER|DESC|CREATE|UNIQUE|INDEX|INCLUDE)\b|\b(\d+)\b/g,
  shell: /((?:^|(?<=\s))#[^\n]*)|("(?:[^"\n])*")|\b(FROM|WORKDIR|COPY|RUN|ENTRYPOINT|AS|git|dotnet)\b|\b(\d+(?:\.\d+)*)\b/gm,
};
export function Codigo({ texto, linguagem = 'csharp' }: { texto: string; linguagem?: 'csharp' | 'sql' | 'shell' }) {
  const partes: ReactNode[] = [];
  let fim = 0;
  for (const m of texto.matchAll(REGRAS[linguagem])) {
    partes.push(texto.slice(fim, m.index));
    const classe = m[1] ? 'com' : m[2] ? 'txt' : m[3] ? 'pal' : 'num';
    partes.push(<span key={m.index} className={classe}>{m[0]}</span>);
    fim = m.index + m[0].length;
  }
  partes.push(texto.slice(fim));
  return <pre className="codigo" tabIndex={0}><code>{partes}</code></pre>;
}

const TIPOS = { docs: 'Documentação', video: 'Vídeo', artigo: 'Artigo', livro: 'Livro ou guia' } as const;
export const idDoVideo = (url: string) => /[?&]v=([\w-]{11})/.exec(url)?.[1];

export function ItemFonte({ f }: { f: Fonte }) {
  return (
    <a className="fonte" href={f.url} target="_blank" rel="noreferrer">
      <strong lang={f.idioma === 'en' ? 'en' : undefined}>{f.titulo}</strong>
      <span>{f.autor}</span>
      <small>{TIPOS[f.tipo]}{f.idioma === 'en' ? ' em inglês' : ''}</small>
    </a>
  );
}

/** Só carrega o YouTube depois do clique, para a página abrir rápido e sem rastreio. */
export function Video({ id, titulo, autor, idioma }: { id: string; titulo: string; autor: string; idioma?: 'pt' | 'en' }) {
  const [tocando, setTocando] = useState(false);
  return (
    <figure className="video">
      {tocando
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={titulo} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : <button onClick={() => setTocando(true)} aria-label={`Assistir: ${titulo}`}><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" width="480" height="360" onError={(e) => { e.currentTarget.hidden = true; }} /><span aria-hidden="true">Assistir</span></button>}
      <figcaption><strong lang={idioma}>{titulo}</strong><span>{autor}{idioma === 'en' ? ', em inglês' : ''}. <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Abrir no YouTube</a></span></figcaption>
    </figure>
  );
}

export const embaralhar = <T,>(lista: readonly T[]) => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function Questao({ q, numero, total, aoResponder, extra }: { q: Pergunta; numero: number; total: number; aoResponder: (certo: boolean) => void; extra?: ReactNode }) {
  const [ordem] = useState(() => embaralhar(q.o.map((_, i) => i)));
  const [escolha, setEscolha] = useState<number | null>(null);
  const respondeu = escolha !== null;
  return (
    <fieldset className="questao">
      <legend><span>Pergunta {numero} de {total}</span>{q.p}</legend>
      <div className="opcoes">
        {ordem.map((i) => (
          <button key={i} disabled={respondeu} data-estado={!respondeu ? undefined : i === q.c ? 'certa' : i === escolha ? 'errada' : 'outra'}
            onClick={() => { setEscolha(i); aoResponder(i === q.c); }}>
            <span>{q.o[i]}</span>{respondeu && i === q.c && <b>Certa</b>}{respondeu && i === escolha && i !== q.c && <b>Sua resposta</b>}
          </button>
        ))}
      </div>
      <div aria-live="polite">{respondeu && <div className="explica"><p><strong>{escolha === q.c ? 'Isso.' : 'Não é essa.'}</strong> {q.e}</p>{extra}</div>}</div>
    </fieldset>
  );
}

export function LinkTema({ id, nome }: { id: string; nome: string }) {
  return <Link to={`/trilha/${id}`}>{nome}</Link>;
}
