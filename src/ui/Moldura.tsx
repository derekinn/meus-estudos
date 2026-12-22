import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { paraRevisar, useProgresso } from '../lib/progresso.ts';

const LINKS = [['/trilha', 'Trilha'], ['/desafios', 'Desafios'], ['/simulado', 'Simulado'], ['/fontes', 'Fontes'], ['/usar-ia', 'Usar IA'], ['/progresso', 'Progresso']] as const;

export function Moldura() {
  const [aberto, setAberto] = useState(false);
  const { pathname } = useLocation();
  const revisar = paraRevisar(useProgresso()).length;
  const conteudo = useRef<HTMLElement>(null);
  const primeira = useRef(true);
  useEffect(() => {
    setAberto(false);
    if (primeira.current) { primeira.current = false; return; }
    conteudo.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo">
        <div className="centro">
          <Link to="/" className="marca">Meus Estudos</Link>
          <button className="abrir" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}>{aberto ? 'Fechar' : 'Menu'}</button>
          <nav id="menu" className={aberto ? 'aberto' : ''} aria-label="Principal">
            {LINKS.map(([para, nome]) => (
              <NavLink key={para} to={para}>{nome}{para === '/progresso' && revisar > 0 && <span className="conta" aria-label={`, ${revisar} para rever`}>{revisar}</span>}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="conteudo" ref={conteudo} tabIndex={-1}><Outlet /></main>
      <footer className="rodape">
        <div className="centro">
          <p>Seu progresso fica salvo neste navegador. Para levar para outro computador, <Link to="/progresso">exporte em Progresso</Link>.</p>
          <p>Os enunciados foram reescritos para este site. Os problemas originais são do LeetCode, e os vídeos e artigos são de seus autores.</p>
        </div>
      </footer>
      {/* A primeira página aberta tem sempre a chave "default". Sem o caminho, ela herdaria a rolagem de outra. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  );
}

export function Erro() {
  return (
    <div className="centro pagina">
      <title>Caminho sem saída | Meus Estudos</title>
      <h1>Caminho sem saída</h1>
      <p className="lide">Esta página não existe ou deu erro ao abrir. Seu progresso continua salvo.</p>
      <p><a className="botao" href="/">Voltar ao início</a></p>
    </div>
  );
}
