import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { desafioPorId, desafios, temas } from '../dados/index.ts';
import { apagarTudo, desafioDe, dia, estaGravando, lerProgresso, normalizar, paraRevisar, sequencia, substituir, temaDe, useProgresso, type Progresso } from '../lib/progresso.ts';

export function PaginaProgresso() {
  const p = useProgresso();
  const arquivo = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState('');
  const [apagar, setApagar] = useState(false);
  const [recebido, setRecebido] = useState<Progresso | null>(null);
  const rever = paraRevisar(p).map((id) => desafioPorId.get(id)).filter((d) => d !== undefined);
  const resolvidos = (f: (d: (typeof desafios)[number]) => boolean) => desafios.filter((d) => f(d) && desafioDe(p, d.id).resolvidoEm).length;
  const total = (f: (d: (typeof desafios)[number]) => boolean) => desafios.filter(f).length;

  const exportar = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(lerProgresso(), null, 1)], { type: 'application/json' }));
    a.download = `meus-estudos-${dia()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setAviso('Arquivo exportado. No outro computador, abra esta página e importe.');
  };
  const escolher = async (f?: File) => {
    if (!f) return;
    let lido: Progresso | null = null;
    try { lido = normalizar(JSON.parse(await f.text())); } catch { /* tratado abaixo */ }
    setRecebido(lido);
    setAviso(lido ? '' : 'Este arquivo não é um progresso exportado daqui.');
  };

  return (
    <div className="coluna">
      <title>Progresso | Meus Estudos</title>
      <h1>Progresso</h1>
      {!estaGravando() && <p className="aviso">O navegador não está deixando salvar. Verifique se está em janela anônima ou sem espaço.</p>}

      <dl className="numeros">
        <div><dt>Temas concluídos</dt><dd>{temas.filter((t) => temaDe(p, t.id).nivel === 3).length}<small> de 24</small></dd></div>
        <div><dt>Desafios fáceis</dt><dd>{resolvidos((d) => d.nivel === 'facil')}<small> de {total((d) => d.nivel === 'facil')}</small></dd></div>
        <div><dt>Desafios médios</dt><dd>{resolvidos((d) => d.nivel === 'medio')}<small> de {total((d) => d.nivel === 'medio')}</small></dd></div>
        <div><dt>Dias seguidos</dt><dd>{sequencia(p)}</dd></div>
      </dl>

      <section>
        <h2>Para rever hoje</h2>
        {rever.length ? <ul className="linhas">{rever.map((d) => <li key={d.id}><Link to={`/desafios/${d.id}`}><span>{d.titulo}</span><small>Melhor nota: {desafioDe(p, d.id).melhor}</small></Link></li>)}</ul>
          : <p>Nada por hoje. Cada desafio resolvido volta depois de 3, 7, 21 e 60 dias.</p>}
      </section>

      <section>
        <h2>Levar para outro computador</h2>
        <p>O progresso fica só neste navegador. Exporte um arquivo para levar ou guardar uma cópia.</p>
        <div className="linha">
          <button className="botao" onClick={exportar}>Exportar progresso</button>
          <button className="botao claro" onClick={() => arquivo.current!.click()}>Importar arquivo</button>
          <input ref={arquivo} type="file" accept="application/json,.json" hidden onChange={(e) => { escolher(e.target.files?.[0]); e.target.value = ''; }} />
          {!apagar && <button className="como-link" onClick={() => setApagar(true)}>Apagar tudo</button>}
        </div>
        {recebido && <p className="aviso">Importar troca o progresso atual pelo do arquivo, que tem {Object.values(recebido.desafios).filter((d) => d.resolvidoEm).length} desafios resolvidos. <button className="botao claro" onClick={() => { substituir(recebido); setRecebido(null); setAviso('Progresso importado.'); }}>Trocar</button> <button className="botao claro" onClick={() => setRecebido(null)}>Cancelar</button></p>}
        {apagar && <p className="aviso">Isso apaga níveis, notas e códigos deste navegador, sem volta. <button className="botao claro" onClick={() => { apagarTudo(); setApagar(false); setAviso('Progresso apagado.'); }}>Apagar de vez</button> <button className="botao claro" onClick={() => setApagar(false)}>Cancelar</button></p>}
        <p role="status">{aviso}</p>
      </section>
    </div>
  );
}
