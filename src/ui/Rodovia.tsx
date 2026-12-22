import { Link } from 'react-router-dom';
import { areas, temas } from '../dados/index.ts';
import { temaDe, type Progresso } from '../lib/progresso.ts';
import { Nivel } from './Partes.tsx';

/** O mapa da trilha como mapa linear de rodovia: seis trechos, quatro paradas em cada um. */
export function Rodovia({ progresso, atual }: { progresso: Progresso; atual?: string }) {
  return (
    <ol className="rodovia">
      {areas.map((a) => (
        <li key={a.id} className="trecho" data-cor={a.cor}>
          <h3 className="placa pequena">{a.nome}</h3>
          <ol className="paradas">
            {temas.filter((t) => t.area.id === a.id).map((t) => {
              const { nivel } = temaDe(progresso, t.id);
              return (
                <li key={t.id} data-n={nivel} data-atual={t.id === atual || undefined}>
                  <Link to={`/trilha/${t.id}`}>
                    <span className="km">km {t.km}</span>
                    <strong>{t.nome}</strong>
                    <Nivel nivel={nivel} />
                  </Link>
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

/** Morros da Zona da Mata com a estrada até o horizonte. */
export function Paisagem() {
  return (
    <svg className="paisagem" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1440" height="620" fill="var(--ceu)" />
      <circle cx="1130" cy="120" r="46" fill="var(--sol)" />
      <path d="M0 330Q130 230 270 300T540 290Q650 200 800 285T1090 280Q1230 190 1440 290V620H0Z" fill="var(--m1)" />
      <path d="M0 390Q170 270 350 370T690 372Q860 280 1010 366T1290 340Q1380 310 1440 330V620H0Z" fill="var(--m2)" />
      <path d="M0 440Q210 350 430 425T740 418Q960 350 1150 430T1440 400V620H0Z" fill="var(--m3)" />
      <path d="M0 500Q260 420 520 460T720 440T960 462Q1210 420 1440 490V620H0Z" fill="var(--m4)" />
      <path d="M716 441H728L1010 620H430Z" fill="var(--asfalto)" />
      <path d="M715 441H717L448 620H424ZM727 441H729L1016 620H992Z" fill="var(--faixa-branca)" />
      <path d="M721.4 449h1.4l.5 12h-2.4ZM720.7 470h2.8l1 22h-4.8ZM719 508h6.2l1.6 34h-9.4ZM716.4 566h11.4l2.6 54h-16.6Z" fill="var(--amarelo)" />
      <g fill="var(--mato)">
        <path d="M150 486q-34-8-22-38 8-28 34-24 26-22 44 6 30 4 20 32-6 24-34 22v34h-12v-34q-20 6-30 2Z" />
        <path d="M1262 470q-28-6-18-32 6-22 28-20 22-18 37 5 25 4 17 27-5 20-29 18v30h-10v-30q-17 5-25 2Z" />
        <path d="M330 452q-16-4-10-19 4-14 17-12 13-10 22 3 15 2 10 16-3 12-17 11v18h-6v-18q-10 3-16 1Z" />
      </g>
    </svg>
  );
}
