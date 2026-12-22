public class Solution
{
    public IList<IList<int>> ThreeSum(int[] nums)
    {
        Array.Sort(nums);
        var trios = new List<IList<int>>();
        for (var i = 0; i < nums.Length - 2; i++)
        {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int inicio = i + 1, fim = nums.Length - 1;
            while (inicio < fim)
            {
                var soma = nums[i] + nums[inicio] + nums[fim];
                if (soma < 0) inicio++;
                else if (soma > 0) fim--;
                else
                {
                    trios.Add([nums[i], nums[inicio], nums[fim]]);
                    inicio++;
                    while (inicio < fim && nums[inicio] == nums[inicio - 1]) inicio++;
                }
            }
        }
        return trios;
    }
}
