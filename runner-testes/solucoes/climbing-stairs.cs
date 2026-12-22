public class Solution
{
    public int ClimbStairs(int n)
    {
        int anterior = 1, atual = 1;
        for (var i = 2; i <= n; i++) (anterior, atual) = (atual, anterior + atual);
        return atual;
    }
}
