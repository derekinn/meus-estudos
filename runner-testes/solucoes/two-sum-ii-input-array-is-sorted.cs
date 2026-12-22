public class Solution
{
    public int[] TwoSum(int[] numbers, int target)
    {
        int inicio = 0, fim = numbers.Length - 1;
        while (inicio < fim)
        {
            var soma = numbers[inicio] + numbers[fim];
            if (soma == target) return [inicio + 1, fim + 1];
            if (soma < target) inicio++;
            else fim--;
        }
        return [];
    }
}
