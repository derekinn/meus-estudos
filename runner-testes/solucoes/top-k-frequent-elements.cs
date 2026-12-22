public class Solution
{
    public int[] TopKFrequent(int[] nums, int k)
    {
        var contagem = new Dictionary<int, int>();
        foreach (var n in nums) contagem[n] = contagem.GetValueOrDefault(n) + 1;
        
        var porFrequencia = new List<int>[nums.Length + 1];
        foreach (var (valor, vezes) in contagem) (porFrequencia[vezes] ??= []).Add(valor);
        
        var resposta = new List<int>();
        for (var vezes = nums.Length; vezes > 0 && resposta.Count < k; vezes--)
            if (porFrequencia[vezes] is { } valores) resposta.AddRange(valores);
        return resposta.Take(k).ToArray();
    }
}
