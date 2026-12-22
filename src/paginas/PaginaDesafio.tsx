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
import { Copiar, Video } from '../ui/Partes.tsx';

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
        <p className="volta"><Link to="/desafios">Desafios</Link>, {d.nivel === 'facil' ? 'fácil' : 'médio'}</p>
        <h1>{d.titulo}</h1>
        {d.enunciado.map((x) => <p key={x}>{x}</p>)}

        {d.tipo === 'csharp' ? (
          <>
            {d.casos.slice(0, d.visiveis).map((c, i) => <dl key={i} className="exemplo"><dt>Entrada</dt><dd>{entrada(d, c)}</dd><dt>Saída</dt><dd>{mostrar(c.esperado)}</dd></dl>)}
                      </>
        ) : <BancoDeDados d={d} />}

        <Dicas d={d} abertas={meu.dicas} />
        <details className="mais"><summary>Sobre este desafio</summary>
          <p>Tema: <Link to={`/trilha/${tema.id}`}>{tema.nome}</Link>. Assunto: {d.assunto}.</p>
          {d.tipo === 'csharp' && d.meta && <p>Tempo esperado: {d.meta === 'constante' ? 'O(log n)' : d.meta === 'linear' ? 'perto de O(n)' : 'O(n²)'}.</p>}
          {d.leetcode && <p>Baseado no problema {d.leetcode.numero} do LeetCode, <a href={`https://leetcode.com/problems/${d.leetcode.slug}/`} target="_blank" rel="noreferrer">{d.leetcode.nome}</a>.</p>}
        </details>
        {d.tipo === 'csharp' && d.video && meu.tentativas > 0 && (
          <details className="mais"><summary>Ver a solução em vídeo</summary><Video id={d.video} titulo={`${d.leetcode!.nome}, LeetCode ${d.leetcode!.numero}`} autor="NeetCode" idioma="en" /></details>
        )}
      </div>

      <div className="mesa">
        <Editor ref={editor} inicial={partida} linguagem={d.tipo} rotulo={`Editor de ${d.tipo === 'sql' ? 'SQL' : 'C#'}`} aoRodar={rodar}
          aoMudar={(t) => { pendente.current = t; clearTimeout(relogio.current); relogio.current = window.setTimeout(guardar, 500); }} />
        <div className="barra">
          <button className="botao" onClick={rodar} disabled={rodando}>{rodando ? (baixando ? 'Esperando o corretor…' : 'Corrigindo…') : 'Corrigir'}</button>
          {confirmar
            ? <span className="linha">Apagar o que escreveu? <button className="como-link" onClick={() => { editor.current!.trocar(inicial); setConfirmar(false); }}>Apagar</button><button className="como-link" onClick={() => setConfirmar(false)}>Manter</button></span>
            : <button className="como-link" onClick={() => setConfirmar(true)}>Recomeçar</button>}
          <span className="ajuda-barra" role="status">
            {baixando ? <>Preparando o C# <progress max={1} value={corretor.parte} aria-label="Preparando o corretor" /></> : corretor.tipo === 'falha' && d.tipo === 'csharp' ? 'O corretor não carregou. Corrigir tenta de novo.' : 'Ctrl + Enter'}
          </span>
        </div>
        <div className="painel" ref={painel} aria-live="polite" aria-busy={rodando}>
          {d.tipo === 'csharp' && rCs && <ResultadoCs d={d} r={rCs.r} irPara={(l, c) => editor.current?.irPara(l, c)} />}
          {d.tipo === 'sql' && rSql && <ResultadoConsulta d={d} r={rSql.r} />}
          {(rCs?.r.fase === 'testes' || rSql?.r.fase === 'testes') && (
            <div className="depois">
              {meu.resolvidoEm && <p>{d.reflexao}</p>}
              <div className="linha">
                {meu.resolvidoEm && proximo && <Link className="botao" to={`/desafios/${proximo.id}`}>Próximo desafio</Link>}
                <Copiar texto={promptRevisao(d, (rCs ?? rSql)!.codigo)}>Copiar para a IA revisar</Copiar>
              </div>
            </div>
          )}
          {!rCs && !rSql && meu.melhor > 0 && <p className="leve">Sua melhor nota: {meu.melhor}</p>}
        </div>
      </div>
    </div>
  );
}

function Dicas({ d, abertas }: { d: Desafio; abertas: number }) {
  return (
    <section className="dicas">
      {abertas > 0 && <ol>{d.dicas.slice(0, abertas).map((x) => <li key={x}>{x}</li>)}</ol>}
      {abertas < 3
        ? <button className="como-link" onClick={() => salvarDesafio(d.id, { dicas: abertas + 1 })}>{abertas === 0 ? 'Ver uma dica' : 'Ver outra dica'}</button>
        : <Link to="/usar-ia">Ainda travado? Peça ajuda à IA</Link>}
    </section>
  );
}

function VerTabela({ t, legenda }: { t: Tabela; legenda: string }) {
  return (
    <div className="rolagem" tabIndex={0} role="region" aria-label={legenda}>
      <table><caption>{legenda}</caption><thead><tr>{t.colunas.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
        <tbody>{t.linhas.slice(0, 50).map((l, i) => <tr key={i}>{l.map((v, j) => <td key={j} data-num={typeof v === 'number' || undefined}>{v === null ? <em>NULL</em> : v}</td>)}</tr>)}</tbody></table>
      {t.linhas.length > 50 && <p className="leve">Mostrando 50 de {t.linhas.length} linhas.</p>}
    </div>
  );
}

function BancoDeDados({ d }: { d: DesafioSql }) {
  const [t, setT] = useState<Record<string, Tabela> | null>(null);
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { let vivo = true; tabelas().then((x) => vivo && setT(x), () => vivo && setFalhou(true)); return () => { vivo = false; }; }, []);
  return (
    <>
      <p>Devolva nesta ordem: {d.colunas.join(', ')}.</p>
      {falhou && <p>O banco não carregou. Recarregue a página para tentar de novo.</p>}
      {t && Object.entries(t).map(([nome, x]) => <details key={nome} className="mais" open={nome === 'Funcionarios'}><summary>{nome} <span>{x.linhas.length} linhas</span></summary><VerTabela t={x} legenda={`Dados de ${nome}`} /></details>)}
      <p className="leve">O banco é SQLite: use LIMIT no lugar de TOP.</p>
    </>
  );
}

function ResultadoConsulta({ d, r }: { d: DesafioSql; r: ResultadoSql }) {
  if (r.fase === 'erro') return <div className="veredito"><h2>A consulta não rodou</h2><p>{r.mensagem}</p></div>;
  const certo = r.visivel && r.oculto;
  return (
    <>
      <div className="veredito" data-bom={certo || undefined}>
        <h2>{certo ? 'Consulta certa' : r.visivel ? 'Certo aqui, errado com outros dados' : 'Ainda não'}</h2>
        <p>{certo ? 'Também passou em um segundo banco, com outros dados.' : r.visivel ? `Em um segundo banco, o resultado não bateu. ${r.motivo} Pense em empates, valores nulos e grupos vazios.` : r.motivo}</p>
      </div>
      {r.avisos.map((a) => <p key={a}>{a}</p>)}
      <div className="lado-a-lado"><VerTabela t={r.obtido} legenda="Sua consulta" />{!r.visivel && <VerTabela t={r.esperado} legenda={d.ordemImporta ? 'Esperado, nesta ordem' : 'Esperado, em qualquer ordem'} />}</div>
    </>
  );
}

function ResultadoCs({ d, r, irPara }: { d: DesafioCSharp; r: Resultado; irPara: (l: number, c?: number) => void }) {
  if (r.fase === 'compilacao') return (
    <div className="veredito">
      <h2>O código não compilou</h2>
      <ul className="erros">{r.erros.map((e, i) => <li key={i}><button className="como-link" onClick={() => irPara(e.linha, e.coluna)}>Linha {e.linha}</button> {e.dica ?? e.mensagem} <small lang="en">{e.codigo}: {e.mensagem}</small></li>)}</ul>
    </div>
  );
  if (r.fase !== 'testes') return <div className="veredito"><h2>{r.fase === 'tempo' ? 'Demorou demais' : r.fase === 'assinatura' ? 'Não achei seu método' : 'O corretor falhou'}</h2><p>{r.mensagem}</p></div>;

  const nota = calcularNota(d, r);
  const passou = r.certos === r.total;
  const falha = r.casos.findIndex((c) => !c.ok);
  const lento = passou && r.escala && nota.eficiencia < 25;
  return (
    <>
      <div className="veredito" data-bom={passou || undefined}>
        <h2>{!passou ? `${r.certos} de ${r.total} testes passaram` : nota.total === 100 ? 'Tudo certo' : 'Funciona, dá para melhorar'}</h2>
        <p>Nota {nota.total}</p>
      </div>

      {/* Um problema por vez: o primeiro teste que falhou vem antes de qualquer outra observação. */}
      {falha >= 0 && <Caso d={d} c={r.casos[falha]} />}
      {lento && <p>Seu código {NOME_CLASSE[r.escala!.classe]}. A meta é menos: procure o que está sendo repetido.</p>}
      {passou && r.revisao.length > 0 && <ul className="revisao">{r.revisao.slice(0, 3).map((n, i) => <li key={i}><button className="como-link" onClick={() => irPara(n.linha)}>Linha {n.linha}</button> {n.texto}</li>)}</ul>}

      <details className="mais"><summary>Ver detalhes</summary>
        {passou && <p>Testes {nota.resultado} de 60. Eficiência {nota.eficiencia} de 25. Clareza {nota.clareza} de 15.</p>}
        {passou && r.escala && <><p>Tempo medido: {NOME_CLASSE[r.escala.classe]}.</p>{r.escala.classe !== 'constante' && <Barras pontos={r.escala.pontos} />}</>}
        {passou && d.escala && !r.escala && <p>Não deu para medir o tempo desta vez.</p>}
        <ol className="testes">{r.casos.map((c, i) => <li key={i}><strong>{c.ok ? 'Passou' : 'Falhou'}</strong><Caso d={d} c={c} /></li>)}</ol>
      </details>
    </>
  );
}

function Caso({ d, c }: { d: DesafioCSharp; c: CasoRodado }) {
  return (
    <dl className="exemplo">
      <dt>Entrada</dt><dd>{entrada(d, c)}</dd>
      <dt>Esperado</dt><dd>{mostrar(c.esperado)}</dd>
      {!c.ok && c.obtido !== undefined && <><dt>Seu código</dt><dd>{mostrar(c.obtido)}</dd></>}
      {c.erro && <><dt>Erro</dt><dd>{c.erro}</dd></>}
      {c.saida && <><dt>Console</dt><dd>{c.saida}</dd></>}
    </dl>
  );
}

function Barras({ pontos }: { pontos: { n: number; ms: number }[] }) {
  const uso = pontos.slice(-5);
  const maior = Math.max(...uso.map((x) => x.ms), 1e-6);
  const f = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 2 });
  return <ul className="barras">{uso.map((x) => <li key={x.n}><span>{x.n.toLocaleString('pt-BR')} itens</span><i style={{ width: `${Math.max(1, (100 * x.ms) / maior)}%` }} /><span>{f.format(x.ms)} ms</span></li>)}</ul>;
}
