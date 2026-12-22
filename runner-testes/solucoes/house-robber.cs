public class Solution
{
    public int Rob(int[] nums)
    {
        int antes = 0, atual = 0;
        foreach (var valor in nums) (antes, atual) = (atual, Math.Max(atual, antes + valor));
        return atual;
    }
}
