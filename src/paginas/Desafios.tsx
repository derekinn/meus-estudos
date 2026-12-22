import { Link, useSearchParams } from 'react-router-dom';
import { desafios, temaPorId } from '../dados/index.ts';
import { desafioDe, dia, useProgresso } from '../lib/progresso.ts';

const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const assuntos = [...new Set(desafios.map((d) => d.assunto))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

export function Desafios() {
  const p = useProgresso();
  const [busca, setBusca] = useSearchParams();
  const ver = (k: string) => busca.get(k) ?? '';
  const mudar = (k: string, v: string) => setBusca((b) => { v ? b.set(k, v) : b.delete(k); return b; }, { replace: true });
  const situacao = (id: string) => {
    const d = desafioDe(p, id);
    return d.revisarEm && d.revisarEm <= dia() ? 'rever' : d.resolvidoEm ? 'resolvido' : d.tentativas ? 'tentando' : 'novo';
  };
  const NOME = { rever: 'Rever hoje', resolvido: 'Resolvido', tentando: 'Em andamento', novo: 'Novo' } as const;

  const achados = desafios.filter((d) =>
    (!ver('nivel') || d.nivel === ver('nivel')) && (!ver('linguagem') || d.tipo === ver('linguagem')) && (!ver('assunto') || d.assunto === ver('assunto'))
    && (!ver('situacao') || situacao(d.id) === ver('situacao')) && (!ver('tema') || d.tema === ver('tema'))
    && (!ver('q') || semAcento(`${d.titulo} ${d.leetcode?.nome ?? ''} ${d.leetcode?.numero ?? ''} ${d.assunto}`).includes(semAcento(ver('q')))));
  const resolvidos = desafios.filter((d) => desafioDe(p, d.id).resolvidoEm).length;
  const grupos = [['facil', 'Fáceis'], ['medio', 'Médios']] as const;

  return (
    <div className="centro pagina">
      <title>Desafios | Meus Estudos</title>
      <h1>Desafios</h1>
      <p className="lide">Escreva a solução aqui mesmo. O site compila seu C#, roda os testes, mede como o tempo cresce e comenta o código. Você resolveu {resolvidos} de {desafios.length}.</p>

      <form className="filtros" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="cresce">Buscar<input id="busca" type="search" value={ver('q')} onChange={(e) => mudar('q', e.target.value)} placeholder="Nome ou número do LeetCode" /></label>
        <label>Dificuldade<select id="f-nivel" value={ver('nivel')} onChange={(e) => mudar('nivel', e.target.value)}><option value="">Todas</option><option value="facil">Fácil</option><option value="medio">Médio</option></select></label>
        <label>Linguagem<select id="f-ling" value={ver('linguagem')} onChange={(e) => mudar('linguagem', e.target.value)}><option value="">C# e SQL</option><option value="csharp">C#</option><option value="sql">SQL</option></select></label>
        <label>Assunto<select id="f-assunto" value={ver('assunto')} onChange={(e) => mudar('assunto', e.target.value)}><option value="">Todos</option>{assuntos.map((a) => <option key={a}>{a}</option>)}</select></label>
        <label>Situação<select id="f-situacao" value={ver('situacao')} onChange={(e) => mudar('situacao', e.target.value)}><option value="">Todas</option>{Object.entries(NOME).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      </form>
      {ver('tema') && <p>Mostrando só o tema {temaPorId.get(ver('tema'))?.nome}. <button className="como-link" onClick={() => mudar('tema', '')}>Ver todos os temas</button></p>}

      <p className="visualmente-oculto" role="status">{achados.length} desafios encontrados</p>
      {achados.length === 0 && <div className="vazio"><p>Nenhum desafio com esses filtros.</p><button className="botao claro" onClick={() => setBusca({}, { replace: true })}>Limpar filtros</button></div>}
      {grupos.map(([nivel, titulo]) => {
        const lista = achados.filter((d) => d.nivel === nivel);
        return lista.length > 0 && (
          <section key={nivel} className={`grupo ${nivel}`}>
            <h2>{titulo} <span>{lista.length}</span></h2>
            <ul>
              {lista.map((d) => {
                const s = situacao(d.id);
                const { melhor } = desafioDe(p, d.id);
                return (
                  <li key={d.id}>
                    <Link to={`/desafios/${d.id}`}>
                      <span className="nome"><strong>{d.titulo}</strong><small>{d.leetcode ? `LeetCode ${d.leetcode.numero}, ${d.leetcode.nome}` : 'Do dia a dia'}</small></span>
                      <span className="ling">{d.tipo === 'sql' ? 'SQL' : 'C#'}</span>
                      <span className="assunto">{d.assunto}</span>
                      <span className="situacao" data-s={s}>{NOME[s]}</span>
                      <span className="melhor">{melhor > 0 ? `${melhor} pontos` : ''}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
