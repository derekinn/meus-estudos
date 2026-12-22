public class Solution
{
    public int LengthOfLongestSubstring(string s)
    {
        var ultimaPosicao = new Dictionary<char, int>();
        int inicio = 0, maior = 0;
        for (var i = 0; i < s.Length; i++)
        {
            if (ultimaPosicao.TryGetValue(s[i], out var antes) && antes >= inicio) inicio = antes + 1;
            ultimaPosicao[s[i]] = i;
            maior = Math.Max(maior, i - inicio + 1);
        }
        return maior;
    }
}
