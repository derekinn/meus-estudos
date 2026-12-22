using System.Reflection;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

namespace MeusEstudos;

/// <summary>Compila o código do aluno em memória com o Roslyn.</summary>
public static class Compilador
{
    private const string UsingsGlobais =
        "global using System; global using System.Collections.Generic; global using System.Linq; " +
        "global using System.Text; global using System.Threading.Tasks;";

    private static readonly Lazy<MetadataReference[]> Referencias = new(() =>
    {
        var asm = typeof(Compilador).Assembly;
        return asm.GetManifestResourceNames()
            .Where(n => n.StartsWith("ref/"))
            .Select(n =>
            {
                using var s = asm.GetManifestResourceStream(n)!;
                return (MetadataReference)MetadataReference.CreateFromStream(s);
            })
            .ToArray();
    });

    public static (CSharpCompilation Compilacao, SyntaxTree Arvore) Preparar(string codigo)
    {
        var opcoes = new CSharpParseOptions(LanguageVersion.Latest);
        var arvore = CSharpSyntaxTree.ParseText(codigo, opcoes, "Solucao.cs");
        var usings = CSharpSyntaxTree.ParseText(UsingsGlobais, opcoes, "Usings.cs");
        var compilacao = CSharpCompilation.Create(
            "Solucao" + Guid.NewGuid().ToString("N"),
            [usings, arvore],
            Referencias.Value,
            new CSharpCompilationOptions(
                OutputKind.DynamicallyLinkedLibrary,
                optimizationLevel: OptimizationLevel.Release,
                concurrentBuild: false));
        return (compilacao, arvore);
    }

    public static (Assembly? Assembly, List<Diagnostic> Erros) Emitir(CSharpCompilation compilacao)
    {
        using var ms = new MemoryStream();
        var r = compilacao.Emit(ms);
        var erros = r.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error).ToList();
        return r.Success ? (Assembly.Load(ms.ToArray()), erros) : (null, erros);
    }

    /// <summary>Dica em português para os erros mais comuns.</summary>
    public static string? Dica(string codigo) => codigo switch
    {
        "CS1002" => "Falta um ponto e vírgula no fim da instrução.",
        "CS1513" => "Falta fechar uma chave }.",
        "CS1514" => "Falta abrir uma chave {.",
        "CS1026" => "Falta fechar um parêntese ).",
        "CS1525" => "Tem algo fora do lugar nesta expressão.",
        "CS0103" => "Este nome não existe aqui. Confira a grafia, maiúsculas e se a variável foi declarada neste escopo.",
        "CS0246" => "O compilador não conhece este tipo. Confira a grafia ou o using.",
        "CS1061" => "Este tipo não tem esse método ou propriedade.",
        "CS0117" => "Este tipo não tem esse membro estático.",
        "CS0029" => "Os tipos não combinam: o valor não converte sozinho para o tipo esperado.",
        "CS0266" => "Precisa de uma conversão explícita, por exemplo (int)valor.",
        "CS0161" => "Existe um caminho em que o método termina sem return.",
        "CS0165" => "A variável pode ser usada antes de receber valor.",
        "CS0128" => "Já existe uma variável com este nome neste escopo.",
        "CS0136" => "Este nome já é usado em um escopo externo. Escolha outro.",
        "CS0019" => "Este operador não funciona entre estes tipos.",
        "CS0021" => "Não dá para usar [ ] neste tipo.",
        "CS0200" => "Esta propriedade é somente leitura.",
        "CS0305" => "Faltou informar o tipo genérico, por exemplo List<int>.",
        "CS1501" => "Nenhuma versão do método recebe essa quantidade de argumentos.",
        "CS1503" => "O argumento não é do tipo que o método espera.",
        "CS4032" => "Para usar await, o método precisa ser async.",
        "CS0127" => "O método é void, então o return não pode levar valor.",
        "CS0126" => "O return precisa devolver um valor.",
        _ => null
    };
}
