public class Solution
{
    public bool IsSubsequence(string s, string t)
    {
        var proxima = 0;
        foreach (var letra in t)
            if (proxima < s.Length && letra == s[proxima]) proxima++;
        return proxima == s.Length;
    }
}
