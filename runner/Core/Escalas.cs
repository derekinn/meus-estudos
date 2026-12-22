using System.Diagnostics;
using System.Reflection;
using System.Text.Json.Nodes;

namespace MeusEstudos;

/// <summary>
/// Estima como o tempo cresce: roda o método com entradas cada vez maiores e
/// compara os tempos. Se dobrar a entrada dobra o tempo, o expoente é perto de 1.
/// </summary>
public static class Escalas
{
    private static readonly Dictionary<string, Func<int, object[]>> Geradores = new()
    {
        ["distintos"] = n => [Embaralhado(n)],
        ["distintosAlvoImpossivel"] = n => [Embaralhado(n), -5],
        ["ordenadoAlvoFim"] = n => [Ordenado(n), 2 * n - 1],
        ["ordenadoAusente"] = n => [Ordenado(n), 2 * n + 1],
        ["positivos"] = n => [Aleatorio(n, 1, 100)],
        ["comZeros"] = n => [Aleatorio(n, 0, 3)],
        ["maioria"] = n => [Enumerable.Range(0, n).Select(i => i % 2 == 0 || i == 1 ? 7 : i).ToArray()],
        ["faltante"] = n => [Embaralhado(n + 1).Where(x => x != n / 2).ToArray()],
        ["somaK"] = n => [Aleatorio(n, 1, 9), -1],
        ["topK"] = n => [Aleatorio(n, 0, n), 5],
        ["maiorK"] = n => [Embaralhado(n), n / 2 + 1],
        ["decrescente"] = n => [Enumerable.Range(0, n).Select(i => n - i).ToArray()],
        ["texto"] = n => [new string('a', n / 2) + new string('b', n - n / 2)],
        ["textoVariado"] = n => [new string(Enumerable.Range(0, n).Select(i => (char)(33 + i % 90)).ToArray())],
        ["palindromo"] = n => [new string('a', n)],
        ["parenteses"] = n => [new string('(', n / 2) + new string(')', n / 2)],
        ["anagramas"] = n => [new string('a', n / 2) + new string('b', n / 2), new string('b', n / 2) + new string('a', n / 2)],
        ["subsequencia"] = n => [new string('a', n / 2), new string('b', n / 2) + new string('a', n / 2)],
        ["intervalos"] = n => [Embaralhado(n).Select(i => new[] { i * 3, i * 3 + 1 }).ToArray()],
        ["palavras"] = n => [Enumerable.Range(0, n).Select(i => "p" + Convert.ToString(i, 8)).ToArray()]
    };

    private static int[] Embaralhado(int n)
    {
        var a = Enumerable.Range(0, n).ToArray();
        new Random(7).Shuffle(a);
        return a;
    }
    private static int[] Ordenado(int n) => Enumerable.Range(0, n).Select(i => i * 2).ToArray();
    private static int[] Aleatorio(int n, int min, int max)
    {
        var r = new Random(11);
        return Enumerable.Range(0, n).Select(_ => r.Next(min, max)).ToArray();
    }

    public static JsonObject? Medir(string id, Type tipo, MethodInfo m)
    {
        if (!Geradores.TryGetValue(id, out var gerar)) return null;
        Console.SetOut(TextWriter.Null);
        var pontos = new List<(int N, double Ms)>();
        var total = Stopwatch.StartNew();
        try
        {
            Tempo(gerar, tipo, m, 30);
            for (var n = 60; n <= 64_000; n *= 2)
            {
                var ms = Tempo(gerar, tipo, m, n);
                pontos.Add((n, ms));
                if (ms > 120 || total.ElapsedMilliseconds > 1500) break;
            }
        }
        catch { return null; }
        if (pontos.Count < 3) return null;

        // Com entradas pequenas, o custo fixo engana. Com poucos pontos, uma medida ruim engana.
        // Por isso a inclinação sai de uma reta ajustada em até 7 pontos, na escala logarítmica.
        var uso = pontos.TakeLast(7).ToList();
        var expoente = Inclinacao(uso.Where(p => p.Ms > 0.0005).ToList());
        // Percorrer 30 mil itens leva bem mais que isto no navegador. Se foi mais rápido, o método
        // não percorre a entrada, e a variação medida é só imprecisão do relógio (0,1 ms no worker).
        if (uso[^1].N >= 30_000 && uso[^1].Ms < 0.06) expoente = 0;
        var lista = new JsonArray();
        foreach (var (n, ms) in pontos)
            lista.Add((JsonNode)new JsonObject { ["n"] = n, ["ms"] = Math.Round(ms, 4) });
        return new JsonObject
        {
            ["expoente"] = Math.Round(expoente, 2),
            ["classe"] = expoente < 0.5 ? "constante" : expoente < 1.45 ? "linear" : expoente < 2.45 ? "quadratica" : "cubica",
            ["pontos"] = lista
        };
    }

    /// <summary>Mínimos quadrados sobre log2(n) e log2(tempo): 1 é linear, 2 é quadrático.</summary>
    private static double Inclinacao(List<(int N, double Ms)> pontos)
    {
        if (pontos.Count < 3) return 0;
        var x = pontos.Select(p => Math.Log2(p.N)).ToList();
        var y = pontos.Select(p => Math.Log2(p.Ms)).ToList();
        var (mx, my) = (x.Average(), y.Average());
        return x.Zip(y, (a, b) => (a - mx) * (b - my)).Sum() / x.Sum(a => (a - mx) * (a - mx));
    }

    /// <summary>
    /// Tempo médio de uma chamada. Prepara um lote de entradas antes de ligar o relógio, porque
    /// ligar e desligar a cada chamada rápida mede mais a imprecisão do relógio do que o código.
    /// </summary>
    private static double Tempo(Func<int, object[]> gerar, Type tipo, MethodInfo m, int n)
    {
        var lote = Math.Clamp(120_000 / n, 2, 300);
        var melhor = double.MaxValue;
        for (var rodada = 0; rodada < 2; rodada++)
        {
            var chamadas = Enumerable.Range(0, lote).Select(_ => (Alvo: Activator.CreateInstance(tipo), Args: gerar(n))).ToArray();
            var relogio = new Stopwatch();
            var feitas = 0;
            relogio.Start();
            foreach (var (alvo, args) in chamadas)
            {
                m.Invoke(alvo, args);
                feitas++;
                if (relogio.ElapsedMilliseconds > 80) break;
            }
            relogio.Stop();
            melhor = Math.Min(melhor, relogio.Elapsed.TotalMilliseconds / feitas);
            if (melhor > 60) break;
        }
        return melhor;
    }
}
