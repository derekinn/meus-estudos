public class Solution
{
    public int MissingNumber(int[] nums)
    {
        long esperada = (long)nums.Length * (nums.Length + 1) / 2;
        foreach (var n in nums) esperada -= n;
        return (int)esperada;
    }
}
