import { useState } from 'react';
import { Link } from 'react-router-dom';
import { areas, temas } from '../dados/index.ts';
import { registrarSimulado, useProgresso } from '../lib/progresso.ts';
import { embaralhar, LinkTema, Questao } from '../ui/Partes.tsx';

type Item = { q: (typeof temas)[number]['quiz'][number]; tema: (typeof temas)[number] };

export function Simulado() {
  const p = useProgresso();
  const [quais, setQuais] = useState<string[]>(areas.map((a) => a.id));
  const [quantas, setQuantas] = useState(10);
  const [prova, setProva] = useState<Item[] | null>(null);
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState<boolean[]>([]);

  const comecar = () => {
    const todas = temas.filter((t) => quais.includes(t.area.id)).flatMap((tema) => tema.quiz.map((q) => ({ q, tema })));
    setProva(embaralhar(todas).slice(0, quantas));
    setAtual(0);
    setRespostas([]);
  };

  if (!prova) {
    const ultimos = p.simulados.slice(-5).reverse();
    return (
      <div className="centro pagina estreita">
        <title>Simulado | Meus Estudos</title>
        <h1>Simulado</h1>
        <p className="lide">Perguntas de vários temas misturados, como em uma entrevista. No fim, você vê o que precisa reler.</p>
        <form className="montar" onSubmit={(e) => { e.preventDefault(); comecar(); }}>
          <fieldset><legend>Áreas</legend>{areas.map((a) => <label key={a.id}><input type="checkbox" checked={quais.includes(a.id)} onChange={(e) => setQuais(e.target.checked ? [...quais, a.id] : quais.filter((x) => x !== a.id))} />{a.nome}</label>)}</fieldset>
          <fieldset><legend>Quantidade</legend>{[10, 20, 40].map((n) => <label key={n}><input type="radio" name="quantas" checked={quantas === n} onChange={() => setQuantas(n)} />{n} perguntas</label>)}</fieldset>
          <button className="botao" disabled={!quais.length}>Começar simulado</button>
          {!quais.length && <p>Marque pelo menos uma área.</p>}
        </form>
        {ultimos.length > 0 && <><h2>Últimos resultados</h2><ul className="lista-simples">{ultimos.map((s, i) => <li key={i}><strong>{s.acertos} de {s.total}</strong><span>{s.em.split('-').reverse().join('/')}</span></li>)}</ul></>}
      </div>
    );
  }

  if (atual >= prova.length) {
    const acertos = respostas.filter(Boolean).length;
    const reler = [...new Map(prova.filter((_, i) => !respostas[i]).map((x) => [x.tema.id, x.tema])).values()];
    return (
      <div className="centro pagina estreita">
        <title>Resultado do simulado | Meus Estudos</title>
        <h1>{acertos} de {prova.length}</h1>
        <p className="lide">{acertos === prova.length ? 'Tudo certo. Tente uma prova maior ou com outras áreas.' : 'Releia estes temas antes do próximo simulado:'}</p>
        <ul className="reler">{reler.map((t) => <li key={t.id}><LinkTema id={t.id} nome={t.nome} /> <span>{t.area.nome}</span></li>)}</ul>
        <div className="linha"><button className="botao" onClick={comecar}>Fazer outro igual</button><button className="botao claro" onClick={() => setProva(null)}>Mudar as áreas</button></div>
      </div>
    );
  }

  const { q, tema } = prova[atual];
  const respondeu = respostas.length > atual;
  return (
    <div className="centro pagina estreita">
      <title>Simulado em andamento | Meus Estudos</title>
      <h1 className="visualmente-oculto">Simulado</h1>
      <progress className="andamento" max={prova.length} value={respostas.length} aria-label="Andamento do simulado" />
      <Questao key={atual} q={q} numero={atual + 1} total={prova.length} extra={<p><Link to={`/trilha/${tema.id}`} target="_blank">Abrir o tema {tema.nome}</Link></p>}
        aoResponder={(certo) => {
          const novas = [...respostas, certo];
          setRespostas(novas);
          if (novas.length === prova.length) registrarSimulado(novas.filter(Boolean).length, prova.length);
        }} />
      <div className="linha">
        {respondeu && <button className="botao" autoFocus onClick={() => setAtual(atual + 1)}>{atual + 1 === prova.length ? 'Ver o resultado' : 'Próxima pergunta'}</button>}
        <button className="botao claro" onClick={() => setProva(null)}>Sair</button>
      </div>
    </div>
  );
}
