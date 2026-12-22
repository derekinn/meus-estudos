import { Link } from 'react-router-dom';
import { temas } from '../dados/index.ts';
import { biblioteca } from '../dados/fontes.ts';
import { ItemFonte } from '../ui/Partes.tsx';

export function Fontes() {
  return (
    <div className="coluna">
      <title>Fontes | Meus Estudos</title>
      <h1>Fontes</h1>
      {biblioteca.map((b) => <section key={b.grupo}><h2>{b.grupo}</h2><ul className="fontes">{b.itens.map((f) => <ItemFonte key={f.url} f={f} />)}</ul></section>)}
      <section>
        <h2>Por tema</h2>
        <div>{temas.map((t) => <details key={t.id} className="mais"><summary>{t.nome}</summary><ul className="fontes">{t.fontes.map((f) => <ItemFonte key={f.url} f={f} />)}</ul><p><Link to={`/trilha/${t.id}`}>Abrir o tema</Link></p></details>)}</div>
      </section>
    </div>
  );
}
