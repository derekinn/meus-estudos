import { useState } from 'react';
import { temas } from '../dados/index.ts';
import { biblioteca } from '../dados/fontes.ts';
import { ItemFonte, LinkTema } from '../ui/Partes.tsx';

export function Fontes() {
  const [idioma, setIdioma] = useState('');
  const [tipo, setTipo] = useState('');
  const serve = (f: { idioma: string; tipo: string }) => (!idioma || f.idioma === idioma) && (!tipo || f.tipo === tipo);
  const comFonte = temas.map((t) => ({ t, fontes: t.fontes.filter(serve) })).filter((x) => x.fontes.length);
  return (
    <div className="centro pagina">
      <title>Fontes | Meus Estudos</title>
      <h1>Fontes</h1>
      <p className="lide">Documentação oficial, professores e artigos usados na trilha. Todos os links foram conferidos.</p>
      {biblioteca.map((b) => (
        <section key={b.grupo} className="estante"><div><h2>{b.grupo}</h2><p>{b.descricao}</p></div><div className="grade-fontes">{b.itens.map((f) => <ItemFonte key={f.url} f={f} />)}</div></section>
      ))}
      <h2 className="separado">Por tema</h2>
      <form className="filtros" onSubmit={(e) => e.preventDefault()}>
        <label>Idioma<select id="f-idioma" value={idioma} onChange={(e) => setIdioma(e.target.value)}><option value="">Todos</option><option value="pt">Português</option><option value="en">Inglês</option></select></label>
        <label>Tipo<select id="f-tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}><option value="">Todos</option><option value="docs">Documentação</option><option value="video">Vídeo</option><option value="artigo">Artigo</option><option value="livro">Livro ou guia</option></select></label>
      </form>
      {comFonte.map(({ t, fontes }) => <section key={t.id} className="estante"><h3><LinkTema id={t.id} nome={t.nome} /></h3><div className="grade-fontes">{fontes.map((f) => <ItemFonte key={f.url} f={f} />)}</div></section>)}
      {!comFonte.length && <p className="vazio">Nenhuma fonte com esses filtros.</p>}
    </div>
  );
}
