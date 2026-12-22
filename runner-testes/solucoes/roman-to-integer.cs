public class Solution
{
    public int RomanToInt(string s)
    {
        var valores = new Dictionary<char, int> { ['I'] = 1, ['V'] = 5, ['X'] = 10, ['L'] = 50, ['C'] = 100, ['D'] = 500, ['M'] = 1000 };
        var total = 0;
        for (var i = 0; i < s.Length; i++)
        {
            var valor = valores[s[i]];
            total += i + 1 < s.Length && valor < valores[s[i + 1]] ? -valor : valor;
        }
        return total;
    }
}
