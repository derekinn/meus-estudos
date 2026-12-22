import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { desafios, temaPorId, temas } from '../dados/index.ts';
import { desafioDe, salvarTema, temaDe, useProgresso } from '../lib/progresso.ts';
import { promptTema } from '../lib/prompts.ts';
import { Erro } from '../ui/Moldura.tsx';
import { Codigo, Copiar, Dificuldade, idDoVideo, ItemFonte, NIVEIS, Questao, Video } from '../ui/Partes.tsx';

export function PaginaTema() {
  const { id = '' } = useParams();
  return temaPorId.has(id) ? <Tema key={id} id={id} /> : <Erro />;
}

function Tema({ id }: { id: string }) {
  const t = temaPorId.get(id)!;
  const p = useProgresso();
  const meu = temaDe(p, id);
  const [rodada, setRodada] = useState(0);
  const [respostas, setRespostas] = useState<Record<number, boolean>>({});
  const posicao = temas.findIndex((x) => x.id === id);
  const [antes, depois] = [temas[posicao - 1], temas[posicao + 1]];
  const ligados = desafios.filter((d) => d.tema === id);
  const respondidas = Object.keys(respostas).length;
  const acertos = Object.values(respostas).filter(Boolean).length;

  const responder = (i: number, certo: boolean) => {
    const novas = { ...respostas, [i]: certo };
    setRespostas(novas);
    if (Object.keys(novas).length === t.quiz.length) {
      salvarTema(id, { quiz: { acertos: Object.values(novas).filter(Boolean).length, total: t.quiz.length }, nivel: Math.max(1, temaDe(p, id).nivel) as 1 }, true);
    }
  };

  return (
    <article data-cor={t.area.cor}>
      <title>{`${t.nome} | Meus Estudos`}</title>
      <header className="cabeca">
        <div className="centro">
          <p><Link to="/trilha">{t.area.nome}</Link>, km {t.km} de 24</p>
          <h1>{t.nome}</h1>
          <p className="lide">{t.resumo}</p>
        </div>
      </header>

      <div className="centro tema">
        <div className="texto">
          {t.secoes.map((s) => (
            <section key={s.titulo}>
              <h2>{s.titulo}</h2>
              {s.texto.map((x) => <p key={x}>{x}</p>)}
              {s.codigo && <Codigo texto={s.codigo} linguagem={s.linguagem} />}
            </section>
          ))}
          <aside className="alerta"><h2>Cuidado na pista</h2><p>{t.armadilha}</p></aside>

          <section>
            <h2>Teste o que ficou</h2>
            {t.quiz.map((q, i) => <Questao key={`${rodada}-${i}`} q={q} numero={i + 1} total={t.quiz.length} aoResponder={(c) => responder(i, c)} />)}
            {respondidas === t.quiz.length ? (
              <p className="resultado-quiz" role="status"><strong>{acertos} de {t.quiz.length}.</strong> {acertos === t.quiz.length ? 'Agora aplique no seu projeto.' : 'Releia o trecho do que errou e tente de novo amanhã.'}{' '}
                <button className="botao claro" onClick={() => { setRespostas({}); setRodada(rodada + 1); }}>Refazer as perguntas</button></p>
            ) : meu.quiz && <p className="dica-leve">Na última vez você acertou {meu.quiz.acertos} de {meu.quiz.total}.</p>}
          </section>

          <section>
            <h2>Aplique no seu projeto</h2>
            <p>{t.pratica}</p>
          </section>

          <section>
            <h2>Explique com suas palavras</h2>
            <label htmlFor="nota">{t.entrevista}</label>
            <textarea id="nota" rows={6} value={meu.nota} onChange={(e) => salvarTema(id, { nota: e.target.value })} placeholder="Escreva como se explicasse para outro júnior, sem consultar nada." />
            <div className="linha"><Copiar texto={promptTema(t) + (meu.nota.trim() ? `\n\nMinha resposta para a primeira pergunta:\n${meu.nota.trim()}` : '')}>Copiar para treinar com a IA</Copiar></div>
            <p className="dica-leve">Cole em uma conversa com a IA. O texto pede uma entrevista, e não a resposta.</p>
          </section>
        </div>

        <div className="lateral">
          <section className="meu-nivel">
            <h2>Seu nível</h2>
            <div role="radiogroup" aria-label="Seu nível neste tema">
              {NIVEIS.map((n, i) => (
                <label key={n}><input type="radio" name="nivel" checked={meu.nivel === i} onChange={() => salvarTema(id, { nivel: i as 0 }, i > meu.nivel)} />{n}</label>
              ))}
            </div>
          </section>
          {ligados.length > 0 && (
            <section>
              <h2>Desafios deste tema</h2>
              <ul className="lista-simples">
                {ligados.slice(0, 6).map((d) => <li key={d.id}><Link to={`/desafios/${d.id}`}><strong>{d.titulo}</strong><span>{desafioDe(p, d.id).resolvidoEm ? 'Resolvido' : d.assunto}</span></Link><Dificuldade nivel={d.nivel} /></li>)}
              </ul>
              {ligados.length > 6 && <p><Link to={`/desafios?tema=${id}`}>Ver os {ligados.length}</Link></p>}
            </section>
          )}
          <section>
            <h2>Fontes</h2>
            {t.fontes.filter((f) => f.tipo !== 'video').map((f) => <ItemFonte key={f.url} f={f} />)}
            {t.fontes.filter((f) => f.tipo === 'video').map((f) => <Video key={f.url} id={idDoVideo(f.url)!} titulo={f.titulo} autor={f.autor} idioma={f.idioma} />)}
          </section>
        </div>
      </div>

      <nav className="centro vizinhos" aria-label="Outros temas">
        {antes ? <Link to={`/trilha/${antes.id}`}><span>km {antes.km}</span>{antes.nome}</Link> : <span />}
        {depois && <Link to={`/trilha/${depois.id}`}><span>km {depois.km}</span>{depois.nome}</Link>}
      </nav>
    </article>
  );
}
