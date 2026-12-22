import { acceptCompletion, autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { MSSQL, sql } from '@codemirror/lang-sql';
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, StreamLanguage, syntaxHighlighting } from '@codemirror/language';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { EditorState } from '@codemirror/state';
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

const cores = HighlightStyle.define([
  { tag: [t.keyword, t.modifier, t.typeName, t.standard(t.name)], color: 'var(--c-pal)', fontWeight: '600' },
  { tag: [t.string, t.character], color: 'var(--c-txt)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--c-num)' },
  { tag: t.comment, color: 'var(--c-com)', fontStyle: 'italic' },
]);
const tema = EditorView.theme({
  '&': { backgroundColor: 'var(--c-fundo)', color: 'var(--c-tinta)', fontSize: '15px', height: '100%' },
  '.cm-scroller': { fontFamily: '"Overpass Mono", Consolas, monospace', lineHeight: '1.6' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--c-tinta)' },
  '.cm-cursor': { borderLeftColor: 'var(--c-tinta)', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: 'var(--c-fundo)', color: 'var(--c-com)', border: 'none' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--c-linha)' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'var(--c-sel)' },
  '.cm-tooltip': { backgroundColor: 'var(--papel)', color: 'var(--tinta)', border: '1px solid var(--traco)' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--verde)', color: 'var(--sobre)' },
});

export interface ControleEditor { irPara: (linha: number, coluna?: number) => void; texto: () => string; trocar: (texto: string) => void }

export function Editor({ inicial, linguagem, rotulo, aoMudar, aoRodar, ref }: {
  inicial: string; linguagem: 'csharp' | 'sql'; rotulo: string; aoMudar: (t: string) => void; aoRodar: () => void; ref?: Ref<ControleEditor>;
}) {
  const alvo = useRef<HTMLDivElement>(null);
  const visao = useRef<EditorView>(null);
  const acoes = useRef({ aoMudar, aoRodar });
  acoes.current = { aoMudar, aoRodar };

  useEffect(() => {
    const v = new EditorView({
      parent: alvo.current!,
      state: EditorState.create({
        doc: inicial,
        extensions: [
          lineNumbers(), history(), drawSelection(), indentOnInput(), bracketMatching(), closeBrackets(), highlightActiveLine(), highlightActiveLineGutter(),
          indentUnit.of('    '), EditorState.tabSize.of(4), autocompletion(),
          linguagem === 'sql' ? sql({ dialect: MSSQL, upperCaseKeywords: true, schema: { Departamentos: ['Id', 'Nome'], Funcionarios: ['Id', 'Nome', 'Salario', 'DepartamentoId', 'GerenteId'], HorasExtras: ['Id', 'FuncionarioId', 'Dia', 'Horas'] } }) : StreamLanguage.define(csharp),
          syntaxHighlighting(cores), tema,
          EditorView.contentAttributes.of({ 'aria-label': rotulo }),
          keymap.of([
            { key: 'Mod-Enter', run: () => { acoes.current.aoRodar(); return true; } },
            // Esc e depois Tab sai do editor, para quem navega só pelo teclado.
            { key: 'Tab', run: acceptCompletion },
            ...closeBracketsKeymap, ...completionKeymap, ...historyKeymap, ...defaultKeymap, indentWithTab,
          ]),
          EditorView.updateListener.of((u) => { if (u.docChanged) acoes.current.aoMudar(u.state.doc.toString()); }),
        ],
      }),
    });
    visao.current = v;
    // A altura das linhas é medida antes de a fonte chegar. Mede de novo quando ela carregar.
    let vivo = true;
    Promise.all([document.fonts.load('15px "Overpass Mono"'), document.fonts.load('600 15px "Overpass Mono"')]).then(() => { if (vivo) v.requestMeasure(); }, () => {});
    return () => { vivo = false; v.destroy(); };
    // O editor nasce uma vez por desafio; a página usa key={id} para recriar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    irPara: (linha, coluna = 1) => {
      const v = visao.current!;
      const l = v.state.doc.line(Math.min(Math.max(1, linha), v.state.doc.lines));
      v.dispatch({ selection: { anchor: Math.min(l.from + coluna - 1, l.to) }, effects: EditorView.scrollIntoView(l.from, { y: 'center' }) });
      v.focus();
    },
    texto: () => visao.current!.state.doc.toString(),
    trocar: (texto) => visao.current!.dispatch({ changes: { from: 0, to: visao.current!.state.doc.length, insert: texto } }),
  }), []);

  return <div className="editor" ref={alvo} />;
}
