public class Solution
{
    public int CoinChange(int[] coins, int amount)
    {
        var minimo = Enumerable.Repeat(amount + 1, amount + 1).ToArray();
        minimo[0] = 0;
        for (var total = 1; total <= amount; total++)
            foreach (var moeda in coins)
                if (moeda <= total) minimo[total] = Math.Min(minimo[total], minimo[total - moeda] + 1);
        return minimo[amount] > amount ? -1 : minimo[amount];
    }
}
