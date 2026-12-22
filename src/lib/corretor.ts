import { useSyncExternalStore } from 'react';
import type { Classe, DesafioCSharp, Json } from '../dados/tipos.ts';

export interface CasoRodado { args: Json[]; ops?: string[]; esperado: Json; obtido?: Json; ok: boolean; ms?: number; erro?: string; saida?: string }
export interface Escala { expoente: number; classe: Classe; pontos: { n: number; ms: number }[] }
export interface Anotacao { linha: number; tipo: 'eficiencia' | 'clareza'; texto: string }
export type Resultado =
  | { fase: 'compilacao'; erros: { linha: number; coluna: number; codigo: string; mensagem: string; dica: string | null }[] }
  | { fase: 'assinatura' | 'falha' | 'tempo'; mensagem: string }
  | { fase: 'testes'; casos: CasoRodado[]; certos: number; total: number; revisao: Anotacao[]; escala?: Escala | null };

export type Estado = { tipo: 'parado' | 'pronto' | 'falha' } | { tipo: 'baixando'; parte: number };

const LIMITE_MS = 12_000;
let worker: Worker | null = null;
let estado: Estado = { tipo: 'parado' };
let seguinte = 1;
const esperas = new Map<number, { fim: (r: Resultado) => void; relogio?: number }>();
const ouvintes = new Set<() => void>();
const definir = (e: Estado) => { estado = e; ouvintes.forEach((f) => f()); };

function encerrar(resposta: Resultado) {
  worker?.terminate();
  worker = null;
  for (const e of esperas.values()) { clearTimeout(e.relogio); e.fim(resposta); }
  esperas.clear();
}

export function prepararCorretor() {
  if (worker) return worker;
  definir({ tipo: 'baixando', parte: 0 });
  const novo = new Worker('/runner/worker.js', { type: 'module' });
  worker = novo;
  const falhou = () => {
    if (worker !== novo) return;
    definir({ tipo: 'falha' });
    encerrar({ fase: 'falha', mensagem: 'O corretor não carregou. Confira a internet e tente de novo.' });
  };
  novo.onerror = falhou;
  novo.onmessage = ({ data }) => {
    if (data.tipo === 'progresso' && estado.tipo === 'baixando') definir({ tipo: 'baixando', parte: data.total ? data.feito / data.total : 0 });
    else if (data.tipo === 'pronto') definir({ tipo: 'pronto' });
    else if (data.tipo === 'falha') falhou();
    else if (data.tipo === 'inicio') {
      const e = esperas.get(data.id);
      // O relógio só começa quando o código roda, para não contar o download.
      if (e) e.relogio = window.setTimeout(() => {
        encerrar({ fase: 'tempo', mensagem: 'Seu código passou de 12 segundos e foi interrompido. Procure um laço que nunca termina ou um cálculo repetido muitas vezes.' });
        definir({ tipo: 'parado' });
        prepararCorretor();
      }, LIMITE_MS);
    } else if (data.tipo === 'resultado') {
      const e = esperas.get(data.id);
      if (!e) return;
      clearTimeout(e.relogio);
      esperas.delete(data.id);
      e.fim(data.resultado);
    }
  };
  return novo;
}

export function avaliar(d: DesafioCSharp, codigo: string): Promise<Resultado> {
  const w = prepararCorretor();
  const id = seguinte++;
  const { classe, metodo, operacoes, casos, comparar, mutacao, limiteMs, escala } = d;
  return new Promise((fim) => {
    esperas.set(id, { fim });
    w.postMessage({ id, pedido: JSON.stringify({ codigo, classe, metodo, operacoes, casos, comparar, mutacao, limiteMs, escala }) });
  });
}

export const useCorretor = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => estado);

const ORDEM: Classe[] = ['constante', 'linear', 'quadratica', 'cubica'];
export const NOME_CLASSE: Record<Classe, string> = {
  constante: 'quase não cresce, como O(1) ou O(log n)', linear: 'cresce junto com a entrada, como O(n) ou O(n log n)',
  quadratica: 'cresce com o quadrado da entrada, como O(n²)', cubica: 'cresce muito rápido, como O(n³) ou pior',
};

export interface Nota { total: number; resultado: number; eficiencia: number; clareza: number }
/** 60 pontos pelos testes, 25 por eficiência e 15 por clareza. Sem todos os testes certos, só conta a primeira parte. */
export function calcularNota(d: DesafioCSharp, r: Extract<Resultado, { fase: 'testes' }>): Nota {
  const resultado = Math.floor((60 * r.certos) / r.total);
  if (r.certos < r.total) return { total: resultado, resultado, eficiencia: 0, clareza: 0 };
  const quantas = (tipo: Anotacao['tipo']) => r.revisao.filter((n) => n.tipo === tipo).length;
  const acima = d.meta && r.escala ? Math.max(0, ORDEM.indexOf(r.escala.classe) - ORDEM.indexOf(d.meta)) : 0;
  // Se a medição já mostrou que está no ritmo esperado, a suspeita da leitura não tira ponto.
  const eficiencia = d.meta && r.escala ? [25, 10, 0, 0][acima] : Math.max(10, 25 - 5 * quantas('eficiencia'));
  const clareza = Math.max(0, 15 - 5 * quantas('clareza'));
  return { total: resultado + eficiencia + clareza, resultado, eficiencia, clareza };
}
