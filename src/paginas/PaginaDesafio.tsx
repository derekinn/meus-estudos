import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { desafioPorId, desafios, temaPorId } from '../dados/index.ts';
import type { Desafio, DesafioCSharp, DesafioSql, Json } from '../dados/tipos.ts';
import { avaliar, calcularNota, NOME_CLASSE, prepararCorretor, useCorretor, type CasoRodado, type Resultado } from '../lib/corretor.ts';
import { desafioDe, registrarTentativa, salvarDesafio, useProgresso } from '../lib/progresso.ts';
import { promptRevisao } from '../lib/prompts.ts';
import { avaliarSql, tabelas, type ResultadoSql, type Tabela } from '../lib/sql.ts';
import { Editor, type ControleEditor } from '../ui/Editor.tsx';
import { Erro } from '../ui/Moldura.tsx';
import { Copiar, Dificuldade, Video } from '../ui/Partes.tsx';

export default function PaginaDesafio() {
  const { id = '' } = useParams();
  const d = desafioPorId.get(id);
  return d ? <Bancada key={id} d={d} /> : <Erro />;
}

const mostrar = (v: Json | undefined): string => {
  if (v === undefined) return 'nada';
  if (typeof v === 'object' && v !== null && !Array.isArray(v) && '$fn' in v) return 'buscar';
  const s = JSON.stringify(v).replace(/,(?=[^\s])/g, ', ');
  return s.length > 220 ? s.slice(0, 220) + '…' : s;
};

/** Nomes dos parâmetros tirados da assinatura inicial, para mostrar "nums = [1, 2]". */
function parametros(d: DesafioCSharp) {
  const dentro = new RegExp(`${d.metodo}\\(([^{]*)\\)`).exec(d.inicial)?.[1] ?? '';
  return dentro.replace(/<[^>]*(<[^>]*>)*[^>]*>/g, '').split(',').map((x) => x.trim().split(/\s+/).at(-1) ?? '');
}
const entrada = (d: DesafioCSharp, c: { args: Json[]; ops?: string[] }) => {
  if (c.ops) return c.ops.map((o, i) => `${i === 0 ? 'new ' : ''}${o}(${(c.args[i] as Json[]).map(mostrar).join(', ')})`).join('\n');
  const nomes = parametros(d);
  return c.args.map((a, i) => `${nomes[i]} = ${mostrar(a)}`).join('\n');
};

function Bancada({ d }: { d: Desafio }) {
  const p = useProgresso();
  const meu = desafioDe(p, d.id);
  const editor = useRef<ControleEditor>(null);
  const painel = useRef<HTMLDivElement>(null);
  const [rodando, setRodando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [rCs, setRCs] = useState<{ r: Resultado; codigo: string } | null>(null);
  const [rSql, setRSql] = useState<{ r: ResultadoSql; codigo: string } | null>(null);
  const vivo = useRef(true);
  const corretor = useCorretor();
  const inicial = d.tipo === 'csharp' ? d.inicial : '-- Escreva sua consulta aqui.\nSELECT ';
  const [partida] = useState(meu.codigo ?? inicial);
  const relogio = useRef(0);
  const pendente = useRef<string | null>(null);
  const guardar = () => { if (pendente.current !== null) { salvarDesafio(d.id, { codigo: pendente.current }); pendente.current = null; } };

  useEffect(() => {
    vivo.current = true;
    if (d.tipo === 'csharp') prepararCorretor();
    addEventListener('pagehide', guardar);
    return () => { vivo.current = false; removeEventListener('pagehide', guardar); clearTimeout(relogio.current); guardar(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rodar = async () => {
    if (rodando) return;
    const codigo = editor.current!.texto();
    clearTimeout(relogio.current);
    pendente.current = codigo;
    guardar();
    setRodando(true);
    if (d.tipo === 'csharp') {
      const r = await avaliar(d, codigo);
      if (r.fase === 'testes') registrarTentativa(d.id, calcularNota(d, r).total, r.certos === r.total);
      if (!vivo.current) return;
      setRCs({ r, codigo });
    } else {
      const r = await avaliarSql(d, codigo);
      if (r.fase === 'testes') registrarTentativa(d.id, r.visivel && r.oculto ? 100 : r.visivel ? 50 : 0, r.visivel && r.oculto);
      if (!vivo.current) return;
      setRSql({ r, codigo });
    }
    setRodando(false);
    requestAnimationFrame(() => painel.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };

  const lista = desafios.filter((x) => x.nivel === d.nivel && x.tipo === d.tipo);
  const proximo = lista[lista.findIndex((x) => x.id === d.id) + 1];
  const tema = temaPorId.get(d.tema)!;
  const baixando = d.tipo === 'csharp' && corretor.tipo === 'baixando';

  return (
    <div className="bancada">
      <title>{`${d.titulo} | Meus Estudos`}</title>
      <div className="enunciado">
        <p className="trilho"><Link to="/desafios">Desafios</Link> <Dificuldade nivel={d.nivel} /> {d.assunto}</p>
        <h1>{d.titulo}</h1>
        {d.leetcode && <p className="origem">Baseado no problema {d.leetcode.numero} do LeetCode, <a href={`https://leetcode.com/problems/${d.leetcode.slug}/`} target="_blank" rel="noreferrer">{d.leetcode.nome}</a>.</p>}
        {d.enunciado.map((x) => <p key={x}>{x}</p>)}

        {d.tipo === 'csharp' ? (
          <>
            <h2>Exemplos</h2>
            {d.casos.slice(0, d.visiveis).map((c, i) => <dl key={i} className="exemplo"><dt>Entrada</dt><dd>{entrada(d, c)}</dd><dt>Saída</dt><dd>{mostrar(c.esperado)}</dd></dl>)}
            {d.meta && <p><strong>Meta de tempo:</strong> {d.meta === 'constante' ? 'O(log n)' : d.meta === 'linear' ? 'perto de O(n)' : 'O(n²)'}.</p>}
          </>
        ) : <BancoDeDados d={d} />}

        <Dicas d={d} abertas={meu.dicas} />
        <p>Conceito por trás: <Link to={`/trilha/${tema.id}`}>{tema.nome}</Link>.</p>
        {d.tipo === 'csharp' && d.video && meu.tentativas > 0 && (
          <details className="solucao"><summary>Ver a explicação em vídeo</summary><p>O vídeo mostra a solução. Tente mais uma vez antes de abrir.</p><Video id={d.video} titulo={`${d.leetcode!.nome}, LeetCode ${d.leetcode!.numero}`} autor="NeetCode" idioma="en" /></details>
        )}
      </div>

      <div className="mesa">
        <Editor ref={editor} inicial={partida} linguagem={d.tipo} rotulo={`Editor de ${d.tipo === 'sql' ? 'SQL' : 'C#'}`} aoRodar={rodar}
          aoMudar={(t) => { pendente.current = t; clearTimeout(relogio.current); relogio.current = window.setTimeout(guardar, 500); }} />
        <div className="barra">
          <button className="botao" onClick={rodar} disabled={rodando}>{rodando ? (baixando ? 'Esperando o corretor…' : 'Corrigindo…') : 'Corrigir meu código'}</button>
          {confirmar
            ? <span className="linha">Apagar o que escreveu? <button className="botao claro" onClick={() => { editor.current!.trocar(inicial); setConfirmar(false); }}>Apagar</button><button className="botao claro" onClick={() => setConfirmar(false)}>Manter</button></span>
            : <button className="botao claro" onClick={() => setConfirmar(true)}>Recomeçar</button>}
          <span className="ajuda-barra" role="status">
            {baixando ? <>Preparando o C# no navegador <progress max={1} value={corretor.parte} aria-label="Preparando o corretor" /></> : corretor.tipo === 'falha' && d.tipo === 'csharp' ? 'O corretor não carregou. Corrigir tenta de novo.' : 'Ctrl + Enter também corrige'}
          </span>
        </div>
        <div className="painel" ref={painel} aria-live="polite" aria-busy={rodando}>
          {d.tipo === 'csharp' && rCs && <ResultadoCs d={d} r={rCs.r} irPara={(l, c) => editor.current?.irPara(l, c)} />}
          {d.tipo === 'sql' && rSql && <ResultadoConsulta d={d} r={rSql.r} />}
          {(rCs?.r.fase === 'testes' || rSql?.r.fase === 'testes') && (
            <div className="depois">
              {desafioDe(p, d.id).resolvidoEm && <p><strong>Para pensar:</strong> {d.reflexao}</p>}
              <div className="linha">
                <Copiar texto={promptRevisao(d, (rCs ?? rSql)!.codigo)}>Copiar para revisar com a IA</Copiar>
                {meu.resolvidoEm && proximo && <Link className="botao claro" to={`/desafios/${proximo.id}`}>Próximo: {proximo.titulo}</Link>}
              </div>
            </div>
          )}
          {!rCs && !rSql && <p className="dica-leve">{meu.melhor > 0 ? `Sua melhor nota aqui é ${meu.melhor}.` : 'A correção aparece aqui, com os testes, a medição de tempo e comentários sobre o código.'}</p>}
        </div>
      </div>
    </div>
  );
}

function Dicas({ d, abertas }: { d: Desafio; abertas: number }) {
  return (
    <section className="dicas">
      <h2>Dicas</h2>
      {abertas > 0 && <ol>{d.dicas.slice(0, abertas).map((x) => <li key={x}>{x}</li>)}</ol>}
      {abertas < 3
        ? <button className="botao claro" onClick={() => salvarDesafio(d.id, { dicas: abertas + 1 })}>{abertas === 0 ? 'Abrir a primeira dica' : `Abrir a dica ${abertas + 1} de 3`}</button>
        : <p className="dica-leve">Essas são todas. Ainda travado? <Link to="/usar-ia">Peça ajuda em degraus</Link>.</p>}
    </section>
  );
}

function VerTabela({ t, legenda }: { t: Tabela; legenda: string }) {
  return (
    <div className="rolagem" tabIndex={0} role="region" aria-label={legenda}>
      <table><caption>{legenda}</caption><thead><tr>{t.colunas.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>{t.linhas.slice(0, 50).map((l, i) => <tr key={i}>{l.map((v, j) => <td key={j} data-num={typeof v === 'number' || undefined}>{v === null ? <em>NULL</em> : v}</td>)}</tr>)}</tbody></table>
      {t.linhas.length > 50 && <p className="dica-leve">Mostrando 50 de {t.linhas.length} linhas.</p>}
    </div>
  );
}

function BancoDeDados({ d }: { d: DesafioSql }) {
  const [t, setT] = useState<Record<string, Tabela> | null>(null);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { let vivo = true; tabelas().then((x) => vivo && setT(x), () => vivo && setFalhou(true)); return () => { vivo = false; }; }, []);
  return (
    <>
      <p><strong>Colunas esperadas:</strong> {d.colunas.join(', ')}. O nome pode ser outro, a ordem não.</p>
      <h2>Tabelas</h2>
      {falhou && <p>O banco não carregou. Recarregue a página para tentar de novo.</p>}
      {t && Object.entries(t).map(([nome, x]) => <details key={nome} className="tabela" open={nome === 'Funcionarios'}><summary>{nome} <span>{x.linhas.length} linhas</span></summary><VerTabela t={x} legenda={`Dados de ${nome}`} /></details>)}
      <p className="dica-leve">O banco daqui é SQLite. Quase tudo funciona igual no SQL Server, mas para limitar linhas use LIMIT no lugar de TOP.</p>
    </>
  );
}

function ResultadoConsulta({ d, r }: { d: DesafioSql; r: ResultadoSql }) {
  if (r.fase === 'erro') return <div className="veredito ruim"><h2>A consulta não rodou</h2><p>{r.mensagem}</p></div>;
  const certo = r.visivel && r.oculto;
  return (
    <>
      <div className={`veredito ${certo ? 'bom' : 'ruim'}`}>
        <h2>{certo ? 'Consulta certa' : r.visivel ? 'Certo aqui, errado com outros dados' : 'Ainda não'}</h2>
        <p>{certo ? 'O resultado bate com os dados da tela e com um segundo banco, que você não vê.' : r.visivel ? `Em um segundo banco, o resultado não bateu. ${r.motivo} Pense em empates, valores nulos e grupos vazios.` : r.motivo}</p>
      </div>
      {r.avisos.map((a) => <p key={a} className="aviso">{a}</p>)}
      <div className="lado-a-lado"><VerTabela t={r.obtido} legenda="Sua consulta" />{!r.visivel && <VerTabela t={r.esperado} legenda={d.ordemImporta ? 'Esperado, nesta ordem' : 'Esperado, em qualquer ordem'} />}</div>
    </>
  );
}

function ResultadoCs({ d, r, irPara }: { d: DesafioCSharp; r: Resultado; irPara: (l: number, c?: number) => void }) {
  if (r.fase === 'compilacao') return (
    <div className="veredito ruim">
      <h2>O código não compilou</h2>
      <ul className="erros">{r.erros.map((e, i) => <li key={i}><button className="como-link" onClick={() => irPara(e.linha, e.coluna)}>Linha {e.linha}</button> {e.dica ?? e.mensagem} <small lang="en">{e.codigo}: {e.mensagem}</small></li>)}</ul>
    </div>
  );
  if (r.fase !== 'testes') return <div className="veredito ruim"><h2>{r.fase === 'tempo' ? 'Demorou demais' : r.fase === 'assinatura' ? 'Não achei seu método' : 'O corretor falhou'}</h2><p>{r.mensagem}</p></div>;

  const nota = calcularNota(d, r);
  const passou = r.certos === r.total;
  const primeiraFalha = r.casos.findIndex((c) => !c.ok);
  return (
    <>
      <div className={`veredito ${passou ? 'bom' : 'ruim'}`}>
        <p className="nota"><strong>{nota.total}</strong> de 100</p>
        <div>
          <h2>{passou ? (nota.total === 100 ? 'Pode entregar' : 'Funciona, e dá para melhorar') : `${r.certos} de ${r.total} testes passaram`}</h2>
          <dl className="partes">
            <div><dt>Testes</dt><dd>{nota.resultado} de 60</dd></div>
            <div><dt>Eficiência</dt><dd>{passou ? `${nota.eficiencia} de 25` : 'depois dos testes'}</dd></div>
            <div><dt>Clareza</dt><dd>{passou ? `${nota.clareza} de 15` : 'depois dos testes'}</dd></div>
          </dl>
        </div>
      </div>

      {passou && d.escala && (
        <section className="medida">
          <h3>Como o tempo cresce</h3>
          {r.escala ? <><p>Medimos seu código com entradas cada vez maiores. Ele {NOME_CLASSE[r.escala.classe]}. {nota.eficiencia === 25 ? 'Está dentro da meta.' : 'A meta pede menos: procure o que está sendo repetido.'}</p><Barras pontos={r.escala.pontos} /></>
            : <p>Não deu para medir com segurança desta vez. Corrija de novo para repetir a medição.</p>}
        </section>
      )}

      {r.revisao.length > 0 && (
        <section className="revisao">
          <h3>Comentários no código</h3>
          <ul>{r.revisao.map((n, i) => <li key={i}><button className="como-link" onClick={() => irPara(n.linha)}>Linha {n.linha}</button> {n.texto}</li>)}</ul>
          <p className="dica-leve">São sugestões automáticas. Se você tem um bom motivo, mantenha como está.</p>
        </section>
      )}

      <section>
        <h3>Testes</h3>
        {r.casos.map((c, i) => <Caso key={i} d={d} c={c} n={i + 1} oculto={i >= d.visiveis} aberto={i === primeiraFalha} />)}
      </section>
    </>
  );
}

function Caso({ d, c, n, oculto, aberto }: { d: DesafioCSharp; c: CasoRodado; n: number; oculto: boolean; aberto: boolean }) {
  return (
    <details className="caso" data-ok={c.ok} open={aberto}>
      <summary><b>{c.ok ? 'Passou' : 'Falhou'}</b> Teste {n}{oculto && ', fora dos exemplos'}</summary>
      <dl className="exemplo">
        <dt>Entrada</dt><dd>{entrada(d, c)}</dd>
        <dt>Esperado</dt><dd>{mostrar(c.esperado)}</dd>
        {c.obtido !== undefined && <><dt>Seu resultado</dt><dd>{mostrar(c.obtido)}</dd></>}
        {c.erro && <><dt>Erro</dt><dd>{c.erro}</dd></>}
        {c.saida && <><dt>Console</dt><dd>{c.saida}</dd></>}
      </dl>
    </details>
  );
}

function Barras({ pontos }: { pontos: { n: number; ms: number }[] }) {
  const uso = pontos.slice(-5);
  const maior = Math.max(...uso.map((x) => x.ms), 1e-6);
  const f = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 2 });
  return <ul className="barras">{uso.map((x) => <li key={x.n}><span>{x.n.toLocaleString('pt-BR')} itens</span><i style={{ width: `${Math.max(1, (100 * x.ms) / maior)}%` }} /><span>{f.format(x.ms)} ms</span></li>)}</ul>;
}
