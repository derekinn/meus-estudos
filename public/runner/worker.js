// Roda o corretor C# fora da tela principal. Se o código do aluno entrar em
// laço infinito, a página encerra este worker e cria outro.
import { dotnet } from './_framework/dotnet.js';

const pronto = (async () => {
  const { getAssemblyExports, getConfig } = await dotnet
    .withModuleConfig({
      onDownloadResourceProgress: (feito, total) => postMessage({ tipo: 'progresso', feito, total }),
    })
    .create();
  const exportado = await getAssemblyExports(getConfig().mainAssemblyName);
  return exportado.MeusEstudos.Interop;
})();

pronto.then(
  () => postMessage({ tipo: 'pronto' }),
  (e) => postMessage({ tipo: 'falha', mensagem: String(e?.message ?? e) }),
);

onmessage = async ({ data }) => {
  try {
    const interop = await pronto;
    postMessage({ tipo: 'inicio', id: data.id });
    postMessage({ tipo: 'resultado', id: data.id, resultado: JSON.parse(await interop.Avaliar(data.pedido)) });
  } catch (e) {
    postMessage({ tipo: 'resultado', id: data.id, resultado: { fase: 'falha', mensagem: String(e?.message ?? e) } });
  }
};
