public class Solution
{
    public int[] TwoSum(int[] nums, int target)
    {
        var posicaoPorValor = new Dictionary<int, int>();
        for (var i = 0; i < nums.Length; i++)
        {
            if (posicaoPorValor.TryGetValue(target - nums[i], out var outro)) return [outro, i];
            posicaoPorValor[nums[i]] = i;
        }
        return [];
    }
}
