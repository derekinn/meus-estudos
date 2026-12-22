import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { desafios, temaPorId, temas } from '../dados/index.ts';
import { desafioDe, salvarTema, temaDe, useProgresso } from '../lib/progresso.ts';
import { promptTema } from '../lib/prompts.ts';
import { Erro } from '../ui/Moldura.tsx';
import { Codigo, Copiar, ItemFonte, Questao } from '../ui/Partes.tsx';

const ETAPAS = [['ler', 'Ler'], ['perguntas', 'Perguntas'], ['praticar', 'Praticar'], ['explicar', 'Explicar']] as const;
type Etapa = (typeof ETAPAS)[number][0];

export function PaginaTema() {
  const { id = '' } = useParams();
  return temaPorId.has(id) ? <Tema key={id} id={id} /> : <Erro />;
}

/** Uma etapa por vez, para a tela pedir uma coisa só. */
function Tema({ id }: { id: string }) {
  const t = temaPorId.get(id)!;
  const p = useProgresso();
  const meu = temaDe(p, id);
  const [busca] = useSearchParams();
  const etapa: Etapa = ETAPAS.find(([e]) => e === busca.get('etapa'))?.[0] ?? 'ler';
  const [rodada, setRodada] = useState(0);
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState<boolean[]>([]);
  const alvo = useRef<HTMLDivElement>(null);
  const primeira = useRef(true);
  useEffect(() => { if (primeira.current) primeira.current = false; else alvo.current?.focus({ preventScroll: true }); }, [etapa]);

  const ligados = desafios.filter((d) => d.tema === id);
  const depois = temas[temas.findIndex((x) => x.id === id) + 1];
  const acertos = respostas.filter(Boolean).length;
  const total = t.quiz.length;
  const feita: Record<Etapa, boolean> = { ler: meu.nivel > 0, perguntas: !!meu.quiz, praticar: meu.nivel >= 2, explicar: meu.nivel === 3 };
  const subir = (nivel: 1 | 2 | 3) => { if (temaDe(p, id).nivel < nivel) salvarTema(id, { nivel }, true); };

  const responder = (certo: boolean) => {
    const novas = [...respostas, certo];
    setRespostas(novas);
    if (novas.length === total) salvarTema(id, { quiz: { acertos: novas.filter(Boolean).length, total }, nivel: Math.max(1, meu.nivel) as 1 }, true);
  };

  return (
    <article className="coluna tema">
      <title>{`${t.nome} | Meus Estudos`}</title>
      <header>
        <p className="volta"><Link to={`/trilha#${t.area.id}`}>{t.area.nome}</Link></p>
        <h1>{t.nome}</h1>
      </header>
      <nav className="etapas" aria-label="Etapas do tema">
        {ETAPAS.map(([e, nome]) => <Link key={e} to={`?etapa=${e}`} aria-current={e === etapa ? 'step' : undefined} data-feita={feita[e] || undefined}>{nome}{feita[e] && <span className="visualmente-oculto">, feita</span>}</Link>)}
      </nav>

      <div ref={alvo} tabIndex={-1} className="etapa">
        {etapa === 'ler' && (
          <>
            <p className="lide">{t.resumo}</p>
            {t.secoes.map((s) => (
              <section key={s.titulo}>
                <h2>{s.titulo}</h2>
                {s.texto.map((x) => <p key={x}>{x}</p>)}
                {s.codigo && <Codigo texto={s.codigo} linguagem={s.linguagem} />}
              </section>
            ))}
            <section><h2>Erro comum</h2><p>{t.armadilha}</p></section>
            <details className="mais"><summary>Fontes para aprofundar</summary><ul className="fontes">{t.fontes.map((f) => <ItemFonte key={f.url} f={f} />)}</ul></details>
            <p><Link className="botao" to="?etapa=perguntas" onClick={() => subir(1)}>Ir para as perguntas</Link></p>
          </>
        )}

        {/* Fica montada mesmo escondida, para não perder as respostas ao voltar para o texto. */}
        <div hidden={etapa !== 'perguntas'} className="etapa">
          {atual < total ? (
            <>
              <Questao key={`${rodada}-${atual}`} q={t.quiz[atual]} numero={atual + 1} total={total} aoResponder={responder} />
              {respostas.length > atual && <p><button className="botao" onClick={() => setAtual(atual + 1)}>{atual + 1 === total ? 'Ver resultado' : 'Próxima'}</button></p>}
            </>
          ) : (
            <>
              <h2>Você acertou {acertos} de {total}</h2>
              <p>{acertos === total ? 'Agora coloque em prática.' : 'Vale reler o texto antes de seguir.'}</p>
              <div className="linha">
                <Link className="botao" to={acertos === total ? '?etapa=praticar' : '?etapa=ler'}>{acertos === total ? 'Praticar' : 'Reler'}</Link>
                <button className="como-link" onClick={() => { setRespostas([]); setAtual(0); setRodada(rodada + 1); }}>Refazer</button>
                {acertos < total && <Link to="?etapa=praticar">Praticar mesmo assim</Link>}
              </div>
            </>
          )}
        </div>

        {etapa === 'praticar' && (
          <>
            <section><h2>No seu projeto</h2><p>{t.pratica}</p></section>
            {ligados.length > 0 && (
              <section>
                <h2>Desafios</h2>
                <ul className="linhas">
                  {ligados.slice(0, 5).map((d) => <li key={d.id}><Link to={`/desafios/${d.id}`}><span>{d.titulo}</span><small>{desafioDe(p, d.id).resolvidoEm ? 'Resolvido' : d.nivel === 'facil' ? 'Fácil' : 'Médio'}</small></Link></li>)}
                </ul>
                {ligados.length > 5 && <p><Link to={`/desafios?tema=${id}`}>Ver os {ligados.length}</Link></p>}
              </section>
            )}
            <p><Link className="botao" to="?etapa=explicar" onClick={() => subir(2)}>Já pratiquei</Link></p>
          </>
        )}

        {etapa === 'explicar' && (
          <>
            <label htmlFor="nota"><h2>{t.entrevista}</h2></label>
            <textarea id="nota" rows={8} value={meu.nota} onChange={(e) => salvarTema(id, { nota: e.target.value })} placeholder="Responda com suas palavras, sem consultar nada." />
            {meu.nivel === 3 ? (
              <>
                <p role="status"><strong>Tema concluído.</strong></p>
                <div className="linha">
                  <Link className="botao" to={depois ? `/trilha/${depois.id}` : '/simulado'}>{depois ? `Próximo: ${depois.nome}` : 'Fazer simulado'}</Link>
                  <button className="como-link" onClick={() => salvarTema(id, { nivel: 2 })}>Desfazer</button>
                </div>
              </>
            ) : <p><button className="botao" onClick={() => subir(3)}>Consigo explicar, concluir tema</button></p>}
            <details className="mais"><summary>Treinar esta resposta com a IA</summary>
              <p>O texto copiado pede uma entrevista, e não a resposta pronta.</p>
              <Copiar texto={promptTema(t) + (meu.nota.trim() ? `\n\nMinha resposta para a primeira pergunta:\n${meu.nota.trim()}` : '')}>Copiar texto</Copiar>
            </details>
          </>
        )}
      </div>
    </article>
  );
}
