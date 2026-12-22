public class Solution
{
    public int LongestConsecutive(int[] nums)
    {
        var numeros = new HashSet<int>(nums);
        var maior = 0;
        foreach (var n in numeros)
        {
            if (numeros.Contains(n - 1)) continue;
            var fim = n;
            while (numeros.Contains(fim + 1)) fim++;
            maior = Math.Max(maior, fim - n + 1);
        }
        return maior;
    }
}
