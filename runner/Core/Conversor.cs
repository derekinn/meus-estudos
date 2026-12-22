using System.Collections;
using System.Globalization;
using System.Text.Json.Nodes;

namespace MeusEstudos;

/// <summary>Converte entre os casos de teste em JSON e os tipos do método do aluno.</summary>
public static class Conversor
{
    public static object? ParaTipo(JsonNode? no, Type tipo)
    {
        if (no is null) return null;
        if (no is JsonObject o && o["$fn"] is { } fn) return Funcoes.Obter(fn.GetValue<string>());
        if (Nullable.GetUnderlyingType(tipo) is { } interno) return ParaTipo(no, interno);
        if (tipo == typeof(int)) return (int)Numero(no);
        if (tipo == typeof(long)) return (long)Numero(no);
        if (tipo == typeof(double)) return Numero(no);
        if (tipo == typeof(decimal)) return (decimal)Numero(no);
        if (tipo == typeof(bool)) return no.GetValue<bool>();
        if (tipo == typeof(string)) return no.GetValue<string>();
        if (tipo == typeof(char)) return no.GetValue<string>()[0];
        if (no is JsonArray lista)
        {
            var item = tipo.IsArray ? tipo.GetElementType()! : tipo.GetGenericArguments()[0];
            var array = Array.CreateInstance(item, lista.Count);
            for (var i = 0; i < lista.Count; i++) array.SetValue(ParaTipo(lista[i], item), i);
            return tipo.IsArray || tipo.IsAssignableFrom(array.GetType()) && !tipo.IsClass
                ? array
                : Activator.CreateInstance(typeof(List<>).MakeGenericType(item), array);
        }
        throw new NotSupportedException($"Tipo de parâmetro não suportado: {tipo.Name}");
    }

    private static double Numero(JsonNode no) =>
        double.Parse(no.ToJsonString(), CultureInfo.InvariantCulture);

    public static JsonNode? ParaJson(object? v) => v switch
    {
        null => null,
        string s => JsonValue.Create(s),
        char c => JsonValue.Create(c.ToString()),
        bool b => JsonValue.Create(b),
        int i => JsonValue.Create(i),
        long l => JsonValue.Create(l),
        double d => double.IsFinite(d) ? JsonValue.Create(d) : JsonValue.Create(d.ToString(CultureInfo.InvariantCulture)),
        decimal m => JsonValue.Create(m),
        IEnumerable e => Lista(e),
        _ => JsonValue.Create(v.ToString())
    };

    private static JsonArray Lista(IEnumerable e)
    {
        var a = new JsonArray();
        foreach (var x in e)
        {
            if (a.Count >= 20_000) throw new InvalidOperationException("O resultado ficou grande demais. Confira se o laço termina.");
            a.Add(ParaJson(x));
        }
        return a;
    }

    /// <summary>exato, conjunto (ordem livre) ou grupos (ordem livre dentro e fora).</summary>
    public static bool Iguais(JsonNode? a, JsonNode? b, string modo) => modo switch
    {
        "conjunto" => Chave(a, false) == Chave(b, false),
        "grupos" => Chave(a, true) == Chave(b, true),
        _ => Exato(a, b)
    };

    private static string Chave(JsonNode? n, bool dentro)
    {
        if (n is not JsonArray a) return n?.ToJsonString() ?? "null";
        return string.Join("|", a.Select(x => dentro ? Chave(x, false) : x?.ToJsonString() ?? "null").Order(StringComparer.Ordinal));
    }

    private static bool Exato(JsonNode? a, JsonNode? b)
    {
        if (a is null || b is null) return a is null && b is null;
        if (a is JsonArray x && b is JsonArray y)
            return x.Count == y.Count && x.Zip(y).All(p => Exato(p.First, p.Second));
        if (a is JsonArray || b is JsonArray) return false;
        var (s, t) = (a.ToJsonString(), b.ToJsonString());
        if (s == t) return true;
        return double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var d1)
            && double.TryParse(t, NumberStyles.Float, CultureInfo.InvariantCulture, out var d2)
            && Math.Abs(d1 - d2) < 1e-5;
    }
}

/// <summary>Funções que alguns desafios recebem como parâmetro.</summary>
public static class Funcoes
{
    public static object Obter(string nome) => nome switch
    {
        // Simula uma consulta lenta: 60 ms para devolver id * 10.
        "buscarPreco" => new Func<int, Task<int>>(async id => { await Task.Delay(60); return id * 10; }),
        _ => throw new NotSupportedException(nome)
    };
}
