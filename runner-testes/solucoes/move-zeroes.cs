public class Solution
{
    public void MoveZeroes(int[] nums)
    {
        var escrita = 0;
        foreach (var n in nums)
            if (n != 0) nums[escrita++] = n;
        while (escrita < nums.Length) nums[escrita++] = 0;
    }
}
