using System.Runtime.InteropServices.JavaScript;

namespace MeusEstudos;

/// <summary>Porta de entrada chamada pelo worker em JavaScript.</summary>
public static partial class Interop
{
    public static void Main() { }

    [JSExport]
    public static Task<string> Avaliar(string pedidoJson) => Avaliador.AvaliarAsync(pedidoJson);
}
