public class Solution
{
    public bool IsAnagram(string s, string t)
    {
        if (s.Length != t.Length) return false;
        var contagem = new int[128];
        for (var i = 0; i < s.Length; i++)
        {
            contagem[s[i]]++;
            contagem[t[i]]--;
        }
        return contagem.All(q => q == 0);
    }
}
