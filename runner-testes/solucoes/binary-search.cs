public class Solution
{
    public int Search(int[] nums, int target)
    {
        int inicio = 0, fim = nums.Length - 1;
        while (inicio <= fim)
        {
            var meio = inicio + (fim - inicio) / 2;
            if (nums[meio] == target) return meio;
            if (nums[meio] < target) inicio = meio + 1;
            else fim = meio - 1;
        }
        return -1;
    }
}
