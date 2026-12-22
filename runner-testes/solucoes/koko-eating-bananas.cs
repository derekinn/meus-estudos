public class Solution
{
    public int MinEatingSpeed(int[] piles, int h)
    {
        int inicio = 1, fim = piles.Max();
        while (inicio < fim)
        {
            var ritmo = inicio + (fim - inicio) / 2;
            var horas = piles.Sum(pilha => (long)(pilha + ritmo - 1) / ritmo);
            if (horas <= h) fim = ritmo;
            else inicio = ritmo + 1;
        }
        return inicio;
    }
}
