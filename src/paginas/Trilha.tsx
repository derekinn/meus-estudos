import { Link } from 'react-router-dom';
import { areas } from '../dados/index.ts';
import { temaDe, useProgresso } from '../lib/progresso.ts';
import { Situacao } from '../ui/Partes.tsx';

export function Trilha() {
  const p = useProgresso();
  return (
    <div className="coluna">
      <title>Trilha | Meus Estudos</title>
      <h1>Trilha</h1>
      {areas.map((a) => (
        <section key={a.id} id={a.id}>
          <h2>{a.nome}</h2>
          <ul className="linhas">
            {a.temas.map((t) => <li key={t.id}><Link to={`/trilha/${t.id}`}><span>{t.nome}</span><Situacao nivel={temaDe(p, t.id).nivel} /></Link></li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
