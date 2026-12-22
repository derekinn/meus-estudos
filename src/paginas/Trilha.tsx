import { Link } from 'react-router-dom';
import { areas, desafios, temas } from '../dados/index.ts';
import { temaDe, useProgresso } from '../lib/progresso.ts';
import { Nivel } from '../ui/Partes.tsx';

export function Trilha() {
  const p = useProgresso();
  return (
    <div className="centro pagina">
      <title>Trilha | Meus Estudos</title>
      <h1>Trilha</h1>
      <p className="lide">Siga na ordem ou comece pelo que você mais usa no trabalho. Cada tema tem explicação, fontes, perguntas e prática.</p>
      {areas.map((a) => (
        <section key={a.id} className="area" data-cor={a.cor}>
          <h2 className="placa pequena">{a.nome}</h2>
          <ul>
            {temas.filter((t) => t.area.id === a.id).map((t) => {
              const n = desafios.filter((d) => d.tema === t.id).length;
              return (
                <li key={t.id}>
                  <Link to={`/trilha/${t.id}`}>
                    <span className="km">km {t.km}</span>
                    <span><strong>{t.nome}</strong><span>{t.resumo}</span></span>
                    <span className="lado"><Nivel nivel={temaDe(p, t.id).nivel} />{n > 0 && <small>{n} {n === 1 ? 'desafio' : 'desafios'}</small>}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
