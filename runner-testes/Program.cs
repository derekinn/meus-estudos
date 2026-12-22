using System.Text.Json.Nodes;
using MeusEstudos;

// Uso: dotnet run --project runner-testes [casos.json]
// Para cada desafio: a solucao de referencia tem que passar em todos os casos
// e o codigo inicial (sem solucao) tem que falhar sem derrubar o avaliador.
var desafios = JsonNode.Parse(File.ReadAllText(args.FirstOrDefault() ?? "runner-testes/casos.json"))!.AsArray();
var falhas = 0;
string[] ordem = ["constante", "linear", "quadratica", "cubica"];
foreach (var d in desafios)
{
    var id = d!["id"]!.GetValue<string>();
    var resposta = await Rodar(d, File.ReadAllText($"runner-testes/solucoes/{id}.cs"));
    var certos = resposta["certos"]?.GetValue<int>() ?? 0;
    var total = resposta["total"]?.GetValue<int>() ?? -1;
    var classe = resposta["escala"]?["classe"]?.GetValue<string>();
    var alvo = d["meta"]?.GetValue<string>();
    var ok = certos == total && (d["escala"] is null || Array.IndexOf(ordem, classe) is >= 0 and var i && i <= Array.IndexOf(ordem, alvo));

    var inicial = await Rodar(d, d["inicial"]!.GetValue<string>());
    var inicialOk = inicial["fase"]!.GetValue<string>() == "testes" && inicial["certos"]!.GetValue<int>() < inicial["total"]!.GetValue<int>();

    Console.WriteLine($"{(ok && inicialOk ? "ok   " : "FALHA")} {id,-44} {certos}/{total} {classe} {resposta["escala"]?["expoente"]} revisao:{resposta["revisao"]?.AsArray().Count}{(inicialOk ? "" : " codigo inicial: " + inicial.ToJsonString())}");
    if (ok && inicialOk) continue;
    falhas++;
    Console.WriteLine("      " + (certos == total ? resposta["escala"]?.ToJsonString() ?? "sem medida" : string.Join("\n      ", (resposta["casos"]?.AsArray().Where(c => !c!["ok"]!.GetValue<bool>()).Select(c => c!.ToJsonString()) ?? [resposta.ToJsonString()]).Take(3))));
}
falhas += await Revisoes();
Console.WriteLine($"{desafios.Count - falhas} de {desafios.Count} desafios conferidos.");
return falhas == 0 ? 0 : 1;

// O revisor precisa apontar os vicios comuns e nao pode inventar problema em codigo bom.
static async Task<int> Revisoes()
{
    (string Nome, string Corpo, string? Espera)[] exemplos =
    [
        ("Contains em lista", "var vistos = new List<int>(); foreach (var n in nums) { if (vistos.Contains(n)) return true; vistos.Add(n); } return false;", "Contains em lista"),
        ("soma de texto", "string texto = \"\"; foreach (var n in nums) texto += n; return texto == \"\";", "string nova"),
        ("catch vazio", "try { return nums[0] > 0; } catch { } return false;", "catch vazio"),
        ("if true/false", "if (nums.Length > 3) return true; else return false;", "devolver a condição"),
        ("== true", "bool ok = nums.Any(); return ok == true;", "redundante"),
        ("Count() > 0", "return nums.Where(n => n > 1).Count() > 0;", "Any()"),
        ("variavel sem uso", "int sobra = 3; return nums.Length > 0;", "nunca usada"),
        ("Console", "Console.WriteLine(nums.Length); return true;", "Console"),
        ("OrderBy no foreach nao conta", "foreach (var n in nums.OrderBy(x => x)) if (n < 0) return true; return false;", null)
    ];
    var erros = 0;
    foreach (var (nome, corpo, espera) in exemplos)
    {
        var pedido = new JsonObject
        {
            ["id"] = nome, ["metodo"] = "Teste",
            ["casos"] = new JsonArray(new JsonObject { ["args"] = new JsonArray(new JsonArray(1, 2)), ["esperado"] = true })
        };
        var r = await Rodar(pedido, "public class Solution { public bool Teste(int[] nums) { " + corpo + " } }");
        var notas = r["revisao"]?.AsArray().Select(n => n!["texto"]!.GetValue<string>()).ToList() ?? [];
        var ok = espera is null ? notas.Count == 0 : notas.Any(n => n.Contains(espera));
        if (!ok) erros++;
        Console.WriteLine($"{(ok ? "ok   " : "FALHA")} revisao: {nome} {(ok ? "" : string.Join(" | ", notas) + r.ToJsonString())}");
    }
    return erros;
}

static async Task<JsonObject> Rodar(JsonNode d, string codigo)
{
    var p = d.DeepClone().AsObject();
    p["codigo"] = codigo;
    return JsonNode.Parse(await Avaliador.AvaliarAsync(p.ToJsonString()))!.AsObject();
}
