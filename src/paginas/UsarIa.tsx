import { degraus, modoProfessor } from '../lib/prompts.ts';
import { Copiar } from '../ui/Partes.tsx';

export function UsarIa() {
  return (
    <div className="centro pagina">
      <title>Usar IA para aprender | Meus Estudos</title>
      <h1>Usar IA sem receber tudo pronto</h1>
      <p className="lide">A IA pode ser quem pergunta, dá pista e revisa. O código continua sendo seu.</p>

      <h2>Travou? Um degrau de ajuda por vez</h2>
      <ol className="degraus">
        {degraus.map((g) => <li key={g.titulo}><h3>{g.titulo}</h3><p>{g.quando}</p>{g.texto && <><blockquote>{g.texto}</blockquote><Copiar texto={g.texto} /></>}</li>)}
      </ol>

      <div className="duas separado">
        <section>
          <h2>Modo professor</h2>
          <p>Cole nas instruções de um projeto do Claude, do ChatGPT ou no começo da conversa. Sem isso, a tendência é a IA responder com a solução inteira.</p>
          <pre className="texto-pronto" tabIndex={0}>{modoProfessor}</pre>
          <Copiar texto={modoProfessor}>Copiar instruções</Copiar>
        </section>
        <section>
          <h2>Quando código pronto é aceitável</h2>
          <ul className="solta">
            <li>Código repetitivo que você já escreveu à mão várias vezes.</li>
            <li>Dúvida de sintaxe, como o formato de uma data.</li>
            <li>Urgência no trabalho. Depois, apague e refaça sozinho.</li>
          </ul>
          <p>Se você não consegue explicar uma linha, ela ainda não é sua.</p>
          <aside className="alerta"><h2>Antes de colar código do trabalho</h2><p>Confirme se a empresa permite. Tire senhas, strings de conexão e dados de pessoas.</p></aside>
        </section>
      </div>

      <h2 className="separado">Uma semana com um tema só</h2>
      <div className="rolagem">
        <table className="semana"><thead><tr><th>Dia</th><th>Você</th><th>A IA</th></tr></thead><tbody>
          <tr><th>Segunda</th><td>Estuda o tema e escreve a explicação</td><td>Faz perguntas e aponta o que faltou</td></tr>
          <tr><th>Terça a quinta</th><td>Resolve desafios e aplica no projeto, uma hora por dia</td><td>Só dá pistas, depois de 30 minutos</td></tr>
          <tr><th>Sexta</th><td>Escreve testes e refatora</td><td>Revisa como um sênior</td></tr>
          <tr><th>Sábado</th><td>Faz uma funcionalidade maior</td><td>É o cliente, com um pedido vago</td></tr>
          <tr><th>Domingo</th><td>Descansa</td><td></td></tr>
        </tbody></table>
      </div>
    </div>
  );
}
