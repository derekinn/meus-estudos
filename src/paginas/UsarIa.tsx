import { degraus, modoProfessor } from '../lib/prompts.ts';
import { Copiar } from '../ui/Partes.tsx';

export function UsarIa() {
  return (
    <div className="coluna">
      <title>Usar IA para aprender | Meus Estudos</title>
      <h1>Usar IA para aprender</h1>
      <p className="lide">Peça ajuda aos poucos. Só passe para o próximo passo se o atual não bastar.</p>
      <ol className="passos">
        {degraus.map((g) => <li key={g.titulo}><h2>{g.titulo}</h2><p>{g.quando}</p>{g.texto && <details className="mais"><summary>Ver o texto pronto</summary><p className="texto-pronto">{g.texto}</p><Copiar texto={g.texto} /></details>}</li>)}
      </ol>
      <section>
        <h2>Modo professor</h2>
        <p>Cole nas instruções da IA para ela perguntar e dar pistas, em vez de entregar a solução.</p>
        <div className="linha"><Copiar texto={modoProfessor}>Copiar instruções</Copiar></div>
        <details className="mais"><summary>Ver as instruções</summary><p className="texto-pronto">{modoProfessor}</p></details>
      </section>
      <section>
        <h2>Antes de colar código do trabalho</h2>
        <p>Confirme se a empresa permite. Tire senhas, strings de conexão e dados de pessoas.</p>
      </section>
    </div>
  );
}
