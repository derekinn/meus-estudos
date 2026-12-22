import { Link } from 'react-router-dom';
import { areas, desafioPorId, desafios, temas } from '../dados/index.ts';
import { desafioDe, paraRevisar, temaDe, useProgresso, type Progresso } from '../lib/progresso.ts';

/** Um desafio só: primeiro o que está na hora de rever, depois um do tema atual, depois o próximo da lista. */
function desafioDeHoje(p: Progresso, tema?: string) {
  const rever = paraRevisar(p).map((id) => desafioPorId.get(id)).find((d) => d !== undefined);
  if (rever) return { d: rever, motivo: 'Hora de rever' };
  const faltam = desafios.filter((d) => !desafioDe(p, d.id).resolvidoEm);
  const d = faltam.find((x) => desafioDe(p, x.id).tentativas > 0) ?? faltam.find((x) => x.tema === tema) ?? faltam[0];
  return d && { d, motivo: desafioDe(p, d.id).tentativas > 0 ? 'Desafio em andamento' : 'Desafio' };
}

const ondeParou = (p: Progresso, id: string) => {
  const { nivel, quiz } = temaDe(p, id);
  return `/trilha/${id}${nivel === 0 ? '' : nivel === 2 ? '?etapa=explicar' : quiz ? '?etapa=praticar' : '?etapa=perguntas'}`;
};

export function Inicio() {
  const p = useProgresso();
  const feitos = temas.filter((t) => temaDe(p, t.id).nivel === 3).length;
  const atual = temas.find((t) => temaDe(p, t.id).nivel < 3);
  const hoje = desafioDeHoje(p, atual?.id);
  return (
    <div className="coluna inicio">
      <title>Meus Estudos | C# e .NET</title>
      {atual ? (
        <section className="agora">
          <h1>{atual.nome}</h1>
          <p className="lide">{atual.resumo}</p>
          <Link className="botao" to={ondeParou(p, atual.id)}>{temaDe(p, atual.id).nivel > 0 ? 'Continuar' : 'Estudar'}</Link>
        </section>
      ) : (
        <section className="agora"><h1>Trilha concluída</h1><p className="lide">Mantenha com um simulado de vez em quando.</p><Link className="botao" to="/simulado">Fazer simulado</Link></section>
      )}

      {hoje && <section className="tambem"><h2>{hoje.motivo}</h2><p><Link to={`/desafios/${hoje.d.id}`}>{hoje.d.titulo}</Link></p></section>}

      <section>
        <div className="andar"><h2>Trilha</h2><span>{feitos} de {temas.length} temas</span></div>
        <progress max={temas.length} value={feitos} aria-label="Temas concluídos" />
        <ul className="linhas">
          {areas.map((a) => (
            <li key={a.id}><Link to={`/trilha#${a.id}`}><span>{a.nome}</span><small>{a.temas.filter((t) => temaDe(p, t.id).nivel === 3).length} de {a.temas.length}</small></Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
