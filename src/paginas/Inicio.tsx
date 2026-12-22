import { Link } from 'react-router-dom';
import { desafioPorId, desafios, temas } from '../dados/index.ts';
import { desafioDe, dia, paraRevisar, sequencia, temaDe, useProgresso, type Progresso } from '../lib/progresso.ts';
import { Dificuldade } from '../ui/Partes.tsx';
import { Paisagem, Rodovia } from '../ui/Rodovia.tsx';

export const proximoTema = (p: Progresso) => temas.find((t) => temaDe(p, t.id).nivel < 3);

/** Um fácil e dois médios ainda não resolvidos, girando com o dia para não repetir sempre os mesmos. */
function sugestoes(p: Progresso) {
  const giro = Number(dia().slice(-2));
  const faltam = (nivel: string, tipo: string) => desafios.filter((d) => d.nivel === nivel && d.tipo === tipo && !desafioDe(p, d.id).resolvidoEm);
  const pegar = <T,>(l: T[]) => (l.length ? [l[giro % l.length]] : []);
  return [...pegar(faltam('facil', 'csharp')), ...pegar(faltam('medio', 'csharp')), ...pegar([...faltam('facil', 'sql'), ...faltam('medio', 'sql')])];
}

export function Inicio() {
  const p = useProgresso();
  const feitos = temas.filter((t) => temaDe(p, t.id).nivel === 3).length;
  const proximo = proximoTema(p);
  const rever = paraRevisar(p).map((id) => desafioPorId.get(id)).filter((d) => d !== undefined);
  const novos = sugestoes(p);
  const seguidos = sequencia(p);
  const comecou = Object.keys(p.dias).length > 0;
  return (
    <>
      <title>Meus Estudos | C# e .NET, de júnior a pleno</title>
      <section className="abertura">
        <Paisagem />
        <div className="centro portico">
          <div className="placa grande">
            <h1><span>Pleno</span><span className="distancia">{24 - feitos} km</span></h1>
            {proximo ? (
              <>
                <p className="saida"><span>{comecou ? 'Próxima parada' : 'Primeira parada'}</span><strong>{proximo.nome}</strong><span>{proximo.area.nome}, km {proximo.km}</span></p>
                <Link className="botao" to={`/trilha/${proximo.id}`}>{comecou ? 'Continuar' : 'Começar a trilha'}</Link>
              </>
            ) : <p className="saida"><strong>Você chegou</strong><span>Agora mantenha com as revisões e os simulados.</span></p>}
          </div>
          <div className="placa servico">
            <h2>{rever.length ? `${rever.length} para rever hoje` : 'Praticar agora'}</h2>
            <p>{rever.length ? 'Refaça sem olhar a solução antiga.' : 'Escreva C# aqui mesmo e receba a correção.'}</p>
            <Link className="botao" to={rever.length ? `/desafios/${rever[0].id}` : novos[0] ? `/desafios/${novos[0].id}` : '/desafios'}>{rever.length ? 'Rever' : 'Abrir um desafio'}</Link>
          </div>
        </div>
      </section>

      <section className="centro secao">
        <div className="titulo-linha">
          <h2>O caminho até pleno</h2>
          <p>São 24 temas. Cada quilômetro só conta quando você consegue explicar sem ajuda.{seguidos > 1 && <strong> Você estudou {seguidos} dias seguidos.</strong>}</p>
        </div>
        <Rodovia progresso={p} atual={proximo?.id} />
      </section>

      <section className="faixa-clara">
        <div className="centro secao duas">
          <div>
            <h2>Para treinar hoje</h2>
            <ul className="lista-simples">
              {[...rever, ...novos].slice(0, 5).map((d) => (
                <li key={d.id}><Link to={`/desafios/${d.id}`}><strong>{d.titulo}</strong><span>{d.tipo === 'sql' ? 'SQL' : 'C#'}, {d.assunto}</span></Link><Dificuldade nivel={d.nivel} /></li>
              ))}
              {!rever.length && !novos.length && <li>Você resolveu todos os desafios. Os próximos aparecem aqui quando chegar a hora de rever.</li>}
            </ul>
            <p><Link to="/desafios">Ver os {desafios.length} desafios</Link></p>
          </div>
          <div>
            <h2>Como estudar um tema</h2>
            <ol className="passos">
              <li><strong>Leia</strong> a explicação e uma das fontes.</li>
              <li><strong>Responda</strong> as quatro perguntas do tema.</li>
              <li><strong>Resolva</strong> um desafio e aplique no seu projeto.</li>
              <li><strong>Explique</strong> com suas palavras, sem consultar nada.</li>
            </ol>
            <p>Travou? <Link to="/usar-ia">Veja como pedir ajuda à IA</Link> sem receber o código pronto.</p>
          </div>
        </div>
      </section>
    </>
  );
}
