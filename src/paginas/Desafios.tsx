import { Link, useSearchParams } from 'react-router-dom';
import { desafios, temaPorId } from '../dados/index.ts';
import { desafioDe, dia, useProgresso } from '../lib/progresso.ts';

const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const FILTROS = { nivel: [['', 'Todos'], ['facil', 'Fáceis'], ['medio', 'Médios']], linguagem: [['', 'C# e SQL'], ['csharp', 'C#'], ['sql', 'SQL']] } as const;

export function Desafios() {
  const p = useProgresso();
  const [busca, setBusca] = useSearchParams();
  const ver = (k: string) => busca.get(k) ?? '';
  const mudar = (k: string, v: string) => setBusca((b) => { v ? b.set(k, v) : b.delete(k); return b; }, { replace: true });
  const situacao = (id: string) => {
    const d = desafioDe(p, id);
    return d.revisarEm && d.revisarEm <= dia() ? 'Rever hoje' : d.resolvidoEm ? 'Resolvido' : d.tentativas ? 'Em andamento' : '';
  };
  const achados = desafios.filter((d) =>
    (!ver('nivel') || d.nivel === ver('nivel')) && (!ver('linguagem') || d.tipo === ver('linguagem')) && (!ver('tema') || d.tema === ver('tema'))
    && (!ver('q') || semAcento(`${d.titulo} ${d.leetcode?.nome ?? ''} ${d.leetcode?.numero ?? ''} ${d.assunto}`).includes(semAcento(ver('q')))));

  return (
    <div className="coluna">
      <title>Desafios | Meus Estudos</title>
      <h1>Desafios</h1>
      <form className="filtros" role="search" onSubmit={(e) => e.preventDefault()}>
        <input id="busca" type="search" aria-label="Buscar por nome, assunto ou número do LeetCode" placeholder="Buscar" value={ver('q')} onChange={(e) => mudar('q', e.target.value)} />
        {Object.entries(FILTROS).map(([k, opcoes]) => (
          <div key={k} className="escolha" role="group" aria-label={k === 'nivel' ? 'Dificuldade' : 'Linguagem'}>
            {opcoes.map(([v, nome]) => <button key={v} type="button" aria-pressed={ver(k) === v} onClick={() => mudar(k, v)}>{nome}</button>)}
          </div>
        ))}
      </form>
      {ver('tema') && <p>Só do tema {temaPorId.get(ver('tema'))?.nome}. <button className="como-link" onClick={() => mudar('tema', '')}>Ver todos</button></p>}
      <p className="visualmente-oculto" role="status">{achados.length} desafios encontrados</p>
      {!achados.length && <p>Nada encontrado. <button className="como-link" onClick={() => setBusca({}, { replace: true })}>Limpar busca</button></p>}
      {([['facil', 'Fáceis'], ['medio', 'Médios']] as const).map(([nivel, titulo]) => {
        const lista = achados.filter((d) => d.nivel === nivel);
        return lista.length > 0 && (
          <section key={nivel}>
            <h2>{titulo}</h2>
            <ul className="linhas">
              {lista.map((d) => { const s = situacao(d.id); return <li key={d.id}><Link to={`/desafios/${d.id}`}><span>{d.titulo}</span>{s ? <span className="situacao" data-feito={s === 'Resolvido' || undefined}>{s}</span> : <small>{d.tipo === 'sql' ? 'SQL' : 'C#'}</small>}</Link></li>; })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
