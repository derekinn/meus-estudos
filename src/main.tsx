import '@fontsource/overpass/400.css';
import '@fontsource/overpass/600.css';
import '@fontsource/overpass/700.css';
import '@fontsource/overpass/800.css';
import '@fontsource/overpass-mono/400.css';
import '@fontsource/overpass-mono/600.css';
import './estilo.css';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Erro, Moldura } from './ui/Moldura.tsx';
import { Inicio } from './paginas/Inicio.tsx';
import { Trilha } from './paginas/Trilha.tsx';
import { PaginaTema } from './paginas/PaginaTema.tsx';
import { Desafios } from './paginas/Desafios.tsx';
import { Simulado } from './paginas/Simulado.tsx';
import { Fontes } from './paginas/Fontes.tsx';
import { UsarIa } from './paginas/UsarIa.tsx';
import { PaginaProgresso } from './paginas/PaginaProgresso.tsx';

const PaginaDesafio = lazy(() => import('./paginas/PaginaDesafio.tsx'));

const rotas = createBrowserRouter([
  {
    element: <Moldura />,
    errorElement: <Erro />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/trilha', element: <Trilha /> },
      { path: '/trilha/:id', element: <PaginaTema /> },
      { path: '/desafios', element: <Desafios /> },
      { path: '/desafios/:id', element: <Suspense fallback={<p className="centro carregando">Abrindo o editor…</p>}><PaginaDesafio /></Suspense> },
      { path: '/simulado', element: <Simulado /> },
      { path: '/fontes', element: <Fontes /> },
      { path: '/usar-ia', element: <UsarIa /> },
      { path: '/progresso', element: <PaginaProgresso /> },
      { path: '*', element: <Erro /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={rotas} /></StrictMode>);
