public class Solution
{
    public string[] Processar(string[] pedidos)
    {
        var processados = new Dictionary<string, (int Numero, string Valor)>();
        var respostas = new List<string>();
        foreach (var pedido in pedidos)
        {
            var partes = pedido.Split('|', 2);
            if (!processados.TryGetValue(partes[0], out var original))
            {
                processados[partes[0]] = (processados.Count + 1, partes[1]);
                respostas.Add($"criado:{processados.Count}");
            }
            else respostas.Add(original.Valor == partes[1] ? $"repetido:{original.Numero}" : "conflito");
        }
        return respostas.ToArray();
    }
}
