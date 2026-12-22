public class Solution
{
    public int SubarraySum(int[] nums, int k)
    {
        var vezes = new Dictionary<int, int> { [0] = 1 };
        int soma = 0, trechos = 0;
        foreach (var n in nums)
        {
            soma += n;
            trechos += vezes.GetValueOrDefault(soma - k);
            vezes[soma] = vezes.GetValueOrDefault(soma) + 1;
        }
        return trechos;
    }
}
