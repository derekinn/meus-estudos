public class Solution
{
    public int MaxProfit(int[] prices)
    {
        int menor = int.MaxValue, lucro = 0;
        foreach (var preco in prices)
        {
            menor = Math.Min(menor, preco);
            lucro = Math.Max(lucro, preco - menor);
        }
        return lucro;
    }
}
