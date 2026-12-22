public class Solution
{
    public int PivotIndex(int[] nums)
    {
        int total = nums.Sum(), esquerda = 0;
        for (var i = 0; i < nums.Length; i++)
        {
            if (esquerda == total - esquerda - nums[i]) return i;
            esquerda += nums[i];
        }
        return -1;
    }
}
