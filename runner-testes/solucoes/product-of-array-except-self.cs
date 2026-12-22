public class Solution
{
    public int[] ProductExceptSelf(int[] nums)
    {
        var produto = new int[nums.Length];
        var acumulado = 1;
        for (var i = 0; i < nums.Length; i++)
        {
            produto[i] = acumulado;
            acumulado *= nums[i];
        }
        acumulado = 1;
        for (var i = nums.Length - 1; i >= 0; i--)
        {
            produto[i] *= acumulado;
            acumulado *= nums[i];
        }
        return produto;
    }
}
