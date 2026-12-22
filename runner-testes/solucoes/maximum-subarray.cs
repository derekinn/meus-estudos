public class Solution
{
    public int MaxSubArray(int[] nums)
    {
        int atual = nums[0], maior = nums[0];
        foreach (var n in nums.Skip(1))
        {
            atual = Math.Max(n, atual + n);
            maior = Math.Max(maior, atual);
        }
        return maior;
    }
}
