import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';

const LINKS = [['/trilha', 'Trilha'], ['/desafios', 'Desafios'], ['/simulado', 'Simulado'], ['/progresso', 'Progresso']] as const;

export function Moldura() {
  const { pathname } = useLocation();
  const conteudo = useRef<HTMLElement>(null);
  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    conteudo.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <header className="topo">
        <Link to="/" className="marca">Meus Estudos</Link>
        <nav aria-label="Principal">{LINKS.map(([para, nome]) => <NavLink key={para} to={para}>{nome}</NavLink>)}</nav>
      </header>
      <main id="conteudo" ref={conteudo} tabIndex={-1}><Outlet /></main>
      <footer className="rodape"><Link to="/fontes">Fontes</Link><Link to="/usar-ia">Usar IA para aprender</Link></footer>
      {/* A primeira página aberta tem sempre a chave "default". Sem o caminho, ela herdaria a rolagem de outra. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  );
}

export function Erro() {
  return (
    <div className="coluna">
      <title>Página não encontrada | Meus Estudos</title>
      <h1>Página não encontrada</h1>
      <p>O endereço não existe ou deu erro ao abrir. Seu progresso continua salvo.</p>
      <p><a className="botao" href="/">Voltar ao início</a></p>
    </div>
  );
}
