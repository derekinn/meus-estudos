public class Solution
{
    public int MaxArea(int[] height)
    {
        int inicio = 0, fim = height.Length - 1, maior = 0;
        while (inicio < fim)
        {
            maior = Math.Max(maior, (fim - inicio) * Math.Min(height[inicio], height[fim]));
            if (height[inicio] < height[fim]) inicio++;
            else fim--;
        }
        return maior;
    }
}
