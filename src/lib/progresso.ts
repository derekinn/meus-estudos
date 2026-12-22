import { useSyncExternalStore } from 'react';

export interface ProgressoTema { nivel: 0 | 1 | 2 | 3; nota: string; quiz?: { acertos: number; total: number } }
export interface ProgressoDesafio {
  codigo?: string; melhor: number; tentativas: number; dicas: number;
  resolvidoEm?: string; revisarEm?: string; revisoes: number;
}
export interface Simulado { em: string; acertos: number; total: number }
export interface Progresso {
  temas: Record<string, ProgressoTema>;
  desafios: Record<string, ProgressoDesafio>;
  simulados: Simulado[];
  dias: Record<string, number>;
}

const CHAVE = 'meus-estudos/v1';
const vazio = (): Progresso => ({ temas: {}, desafios: {}, simulados: [], dias: {} });
const NIVEIS_MAX = 3;

/** Data local no formato 2026-12-22 (toISOString usaria UTC e viraria o dia às 21h no Brasil). */
export const dia = (deslocamento = 0, base = new Date()) => {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + deslocamento);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const objeto = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v);
const inteiro = (v: unknown, max: number) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
const data = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

/** Aceita só o que tem o formato certo, porque o arquivo importado pode estar estragado. */
export function normalizar(bruto: unknown): Progresso | null {
  if (!objeto(bruto) || !objeto(bruto.temas) || !objeto(bruto.desafios)) return null;
  const p = vazio();
  for (const [id, t] of Object.entries(bruto.temas)) {
    if (!objeto(t)) continue;
    p.temas[id] = { nivel: inteiro(t.nivel, NIVEIS_MAX) as ProgressoTema['nivel'], nota: typeof t.nota === 'string' ? t.nota : '' };
    if (objeto(t.quiz)) p.temas[id].quiz = { acertos: inteiro(t.quiz.acertos, 99), total: inteiro(t.quiz.total, 99) };
  }
  for (const [id, d] of Object.entries(bruto.desafios)) {
    if (!objeto(d)) continue;
    p.desafios[id] = {
      codigo: typeof d.codigo === 'string' ? d.codigo : undefined, melhor: inteiro(d.melhor, 100), tentativas: inteiro(d.tentativas, 99999),
      dicas: inteiro(d.dicas, 3), revisoes: inteiro(d.revisoes, 99), resolvidoEm: data(d.resolvidoEm), revisarEm: data(d.revisarEm),
    };
  }
  if (Array.isArray(bruto.simulados)) p.simulados = bruto.simulados.filter((s) => objeto(s) && data(s.em)).map((s) => ({ em: s.em, acertos: inteiro(s.acertos, 99), total: inteiro(s.total, 99) }));
  if (objeto(bruto.dias)) for (const [k, v] of Object.entries(bruto.dias)) if (data(k)) p.dias[k] = inteiro(v, 9999);
  return p;
}

function ler(): Progresso {
  try { return normalizar(JSON.parse(localStorage.getItem(CHAVE) ?? 'null')) ?? vazio(); } catch { return vazio(); }
}

let atual = ler();
let gravou = true;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

function mudar(proximo: Progresso) {
  atual = proximo;
  try { localStorage.setItem(CHAVE, JSON.stringify(atual)); gravou = true; } catch { gravou = false; }
  avisar();
}
// Outra aba do site salvou algo: usa a versão dela.
addEventListener('storage', (e) => { if (e.key === CHAVE) { atual = ler(); avisar(); } });

export const useProgresso = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => ouvintes.delete(f); }, () => atual);
export const estaGravando = () => gravou;
export const lerProgresso = () => atual;

export const temaDe = (p: Progresso, id: string): ProgressoTema => p.temas[id] ?? { nivel: 0, nota: '' };
export const desafioDe = (p: Progresso, id: string): ProgressoDesafio => p.desafios[id] ?? { melhor: 0, tentativas: 0, dicas: 0, revisoes: 0 };

const comAtividade = (p: Progresso): Progresso => ({ ...p, dias: { ...p.dias, [dia()]: (p.dias[dia()] ?? 0) + 1 } });

export function salvarTema(id: string, m: Partial<ProgressoTema>, conta = false) {
  const p = { ...atual, temas: { ...atual.temas, [id]: { ...temaDe(atual, id), ...m } } };
  mudar(conta ? comAtividade(p) : p);
}
export function salvarDesafio(id: string, m: Partial<ProgressoDesafio>) {
  mudar({ ...atual, desafios: { ...atual.desafios, [id]: { ...desafioDe(atual, id), ...m } } });
}

/** Dias até rever: esquecer um pouco antes de refazer ajuda a fixar. */
const INTERVALOS = [3, 7, 21, 60];
export function registrarTentativa(id: string, nota: number, resolveu: boolean) {
  const antes = desafioDe(atual, id);
  const novo: ProgressoDesafio = { ...antes, tentativas: antes.tentativas + 1, melhor: Math.max(antes.melhor, nota) };
  if (resolveu) {
    const revisando = antes.revisarEm !== undefined && antes.revisarEm <= dia();
    if (!antes.resolvidoEm) { novo.resolvidoEm = dia(); novo.revisarEm = dia(INTERVALOS[0]); }
    else if (revisando) {
      novo.revisoes = antes.revisoes + 1;
      novo.revisarEm = dia(INTERVALOS[Math.min(novo.revisoes, INTERVALOS.length - 1)]);
    }
  }
  mudar(comAtividade({ ...atual, desafios: { ...atual.desafios, [id]: novo } }));
}
export function registrarSimulado(acertos: number, total: number) {
  mudar(comAtividade({ ...atual, simulados: [...atual.simulados, { em: dia(), acertos, total }] }));
}
export const paraRevisar = (p: Progresso) => Object.entries(p.desafios).filter(([, d]) => d.revisarEm && d.revisarEm <= dia()).map(([id]) => id);
export const substituir = (p: Progresso) => mudar(p);
export const apagarTudo = () => mudar(vazio());

export function sequencia(p: Progresso) {
  let n = 0;
  let i = p.dias[dia()] ? 0 : -1;
  while (p.dias[dia(i)]) { n++; i--; }
  return n;
}
