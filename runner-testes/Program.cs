using System.Text.Json.Nodes;
using MeusEstudos;

// Uso: dotnet run --project runner-testes [casos.json]
// Para cada desafio: a solucao de referencia tem que passar em todos os casos
// e o codigo inicial (sem solucao) tem que falhar sem derrubar o avaliador.
var desafios = JsonNode.Parse(File.ReadAllText(args.FirstOrDefault() ?? "runner-testes/casos.json"))!.AsArray();
var falhas = 0;
foreach (var d in desafios)
{
    var id = d!["id"]!.GetValue<string>();
    var resposta = await Rodar(d, File.ReadAllText($"runner-testes/solucoes/{id}.cs"));
    var certos = resposta["certos"]?.GetValue<int>() ?? 0;
    var total = resposta["total"]?.GetValue<int>() ?? -1;
    var classe = resposta["escala"]?["classe"]?.GetValue<string>();
    var alvo = d["meta"]?.GetValue<string>();
    var ok = certos == total && (d["escala"] is null || classe == alvo);

    var inicial = await Rodar(d, d["inicial"]!.GetValue<string>());
    var inicialOk = inicial["fase"]!.GetValue<string>() == "testes" && inicial["certos"]!.GetValue<int>() < inicial["total"]!.GetValue<int>();

    Console.WriteLine($"{(ok && inicialOk ? "ok   " : "FALHA")} {id,-44} {certos}/{total} {classe} {resposta["escala"]?["expoente"]} revisao:{resposta["revisao"]?.AsArray().Count}{(inicialOk ? "" : " codigo inicial: " + inicial.ToJsonString())}");
    if (ok && inicialOk) continue;
    falhas++;
    Console.WriteLine("      " + (certos == total ? resposta["escala"]?.ToJsonString() ?? "sem medida" : string.Join("\n      ", (resposta["casos"]?.AsArray().Where(c => !c!["ok"]!.GetValue<bool>()).Select(c => c!.ToJsonString()) ?? [resposta.ToJsonString()]).Take(3))));
}
Console.WriteLine($"{desafios.Count - falhas} de {desafios.Count} desafios conferidos.");
return falhas == 0 ? 0 : 1;

static async Task<JsonObject> Rodar(JsonNode d, string codigo)
{
    var p = d.DeepClone().AsObject();
    p["codigo"] = codigo;
    return JsonNode.Parse(await Avaliador.AvaliarAsync(p.ToJsonString()))!.AsObject();
}
