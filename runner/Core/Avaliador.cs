using System.Diagnostics;
using System.Reflection;
using System.Text.Json.Nodes;
using Microsoft.CodeAnalysis;

namespace MeusEstudos;

/// <summary>Compila, roda os casos de teste, mede o crescimento do tempo e revisa o código.</summary>
public static class Avaliador
{
    public static async Task<string> AvaliarAsync(string pedidoJson)
    {
        var saidaOriginal = Console.Out;
        try
        {
            return (await Avaliar(JsonNode.Parse(pedidoJson)!.AsObject())).ToJsonString();
        }
        catch (Exception e)
        {
            return new JsonObject { ["fase"] = "falha", ["mensagem"] = e.Message }.ToJsonString();
        }
        finally { Console.SetOut(saidaOriginal); }
    }

    private static async Task<JsonObject> Avaliar(JsonObject p)
    {
        var codigo = p["codigo"]!.GetValue<string>();
        var (compilacao, arvore) = Compilador.Preparar(codigo);
        var (asm, erros) = Compilador.Emitir(compilacao);
        if (asm is null) return new JsonObject { ["fase"] = "compilacao", ["erros"] = Erros(erros) };

        var nomeClasse = p["classe"]?.GetValue<string>() ?? "Solution";
        var tipo = asm.GetTypes().FirstOrDefault(t => t.Name == nomeClasse);
        if (tipo is null) return Assinatura($"Não encontrei a classe {nomeClasse}. Mantenha o nome que veio no editor.");

        var casos = p["casos"]!.AsArray();
        var operacoes = p["operacoes"]?.GetValue<bool>() ?? false;
        MethodInfo? metodo = null;
        if (!operacoes)
        {
            var nomeMetodo = p["metodo"]!.GetValue<string>();
            metodo = tipo.GetMethods().FirstOrDefault(m => m.Name == nomeMetodo && m.DeclaringType == tipo);
            if (metodo is null) return Assinatura($"Não encontrei o método público {nomeMetodo}. Mantenha o nome e o public.");
            var qtd = casos.Count > 0 ? casos[0]!["args"]!.AsArray().Count : metodo.GetParameters().Length;
            if (metodo.GetParameters().Length != qtd) return Assinatura($"{nomeMetodo} precisa receber {qtd} parâmetro(s).");
        }

        var modo = p["comparar"]?.GetValue<string>() ?? "exato";
        var mutacao = p["mutacao"]?.GetValue<bool>() ?? false;
        var limite = p["limiteMs"]?.GetValue<double>();
        var resultados = new JsonArray();
        var certos = 0;
        foreach (var c in casos)
        {
            var r = operacoes ? RodarOperacoes(tipo, c!) : await RodarCaso(tipo, metodo!, c!, modo, mutacao, limite);
            if (r["ok"]!.GetValue<bool>()) certos++;
            resultados.Add((JsonNode)r);
        }

        var todos = certos == casos.Count;
        var saida = new JsonObject
        {
            ["fase"] = "testes",
            ["casos"] = resultados,
            ["certos"] = certos,
            ["total"] = casos.Count,
            ["revisao"] = Revisor.Revisar(compilacao, arvore)
        };
        if (todos && p["escala"]?.GetValue<string>() is { } id && metodo is not null)
            saida["escala"] = Escalas.Medir(id, tipo, metodo);
        return saida;
    }

    private static JsonObject Assinatura(string msg) => new() { ["fase"] = "assinatura", ["mensagem"] = msg };

    private static JsonArray Erros(List<Diagnostic> erros)
    {
        var a = new JsonArray();
        foreach (var e in erros.Where(e => e.Location.IsInSource).OrderBy(e => e.Location.SourceSpan.Start).Take(8))
        {
            var pos = e.Location.GetLineSpan().StartLinePosition;
            a.Add((JsonNode)new JsonObject
            {
                ["linha"] = pos.Line + 1, ["coluna"] = pos.Character + 1, ["codigo"] = e.Id,
                ["mensagem"] = e.GetMessage(System.Globalization.CultureInfo.InvariantCulture),
                ["dica"] = Compilador.Dica(e.Id)
            });
        }
        return a;
    }

    private static async Task<JsonObject> RodarCaso(Type tipo, MethodInfo m, JsonNode caso, string modo, bool mutacao, double? limite)
    {
        var r = new JsonObject { ["args"] = caso["args"]!.DeepClone(), ["esperado"] = caso["esperado"]?.DeepClone() };
        var console = new StringWriter();
        Console.SetOut(console);
        var relogio = new Stopwatch();
        try
        {
            var args = m.GetParameters().Select((pr, i) => Conversor.ParaTipo(caso["args"]![i], pr.ParameterType)).ToArray();
            var alvo = m.IsStatic ? null : Activator.CreateInstance(tipo);
            relogio.Start();
            var valor = m.Invoke(alvo, args);
            if (valor is Task t)
            {
                await t;
                valor = t.GetType().GetProperty("Result")?.GetValue(t);
            }
            relogio.Stop();
            var obtido = Conversor.ParaJson(mutacao ? args[0] : valor);
            var ok = Conversor.Iguais(caso["esperado"], obtido, modo);
            r["obtido"] = obtido;
            if (ok && limite is { } max && relogio.Elapsed.TotalMilliseconds > max)
            {
                ok = false;
                r["erro"] = $"Resultado certo, mas levou {relogio.ElapsedMilliseconds} ms e o limite é {max} ms.";
            }
            r["ok"] = ok;
        }
        catch (Exception e)
        {
            r["ok"] = false;
            r["erro"] = Explicar(e);
        }
        r["ms"] = Math.Round(relogio.Elapsed.TotalMilliseconds, 2);
        var texto = console.ToString();
        if (texto.Length > 0) r["saida"] = texto.Length > 2000 ? texto[..2000] + "..." : texto;
        return r;
    }

    /// <summary>Desafios de projeto de classe: uma lista de chamadas e o retorno esperado de cada uma.</summary>
    private static JsonObject RodarOperacoes(Type tipo, JsonNode caso)
    {
        var ops = caso["ops"]!.AsArray();
        var args = caso["args"]!.AsArray();
        var r = new JsonObject { ["ops"] = ops.DeepClone(), ["args"] = args.DeepClone(), ["esperado"] = caso["esperado"]!.DeepClone() };
        var obtido = new JsonArray();
        Console.SetOut(new StringWriter());
        try
        {
            object? alvo = null;
            for (var i = 0; i < ops.Count; i++)
            {
                var nome = ops[i]!.GetValue<string>();
                var valores = args[i]!.AsArray();
                if (i == 0)
                {
                    var ctor = tipo.GetConstructors().First(c => c.GetParameters().Length == valores.Count);
                    alvo = ctor.Invoke(ctor.GetParameters().Select((q, k) => Conversor.ParaTipo(valores[k], q.ParameterType)).ToArray());
                    obtido.Add(null);
                    continue;
                }
                var m = tipo.GetMethod(nome) ?? throw new MissingMethodException($"Não encontrei o método público {nome}.");
                obtido.Add(Conversor.ParaJson(m.Invoke(alvo, m.GetParameters().Select((q, k) => Conversor.ParaTipo(valores[k], q.ParameterType)).ToArray())));
            }
            r["ok"] = Conversor.Iguais(caso["esperado"], obtido, "exato");
        }
        catch (Exception e)
        {
            r["ok"] = false;
            r["erro"] = Explicar(e);
        }
        r["obtido"] = obtido;
        return r;
    }

    private static string Explicar(Exception e)
    {
        while (e is TargetInvocationException or AggregateException && e.InnerException is not null) e = e.InnerException;
        var dica = e switch
        {
            IndexOutOfRangeException => "Você acessou uma posição que não existe. Confira o começo e o fim do laço.",
            ArgumentOutOfRangeException => "Um índice ou tamanho passou do limite da coleção.",
            NullReferenceException => "Algo está nulo e você tentou usar.",
            KeyNotFoundException => "A chave não existe no dicionário. Confira antes de ler.",
            DivideByZeroException => "Houve uma divisão por zero.",
            InvalidOperationException => "A coleção estava vazia ou mudou durante o foreach.",
            NotImplementedException => "Ainda falta escrever a solução.",
            _ => e.Message
        };
        return $"{e.GetType().Name}: {dica}";
    }
}
