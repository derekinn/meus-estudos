public class Solution
{
    public string LongestCommonPrefix(string[] strs)
    {
        var tamanho = 0;
        while (tamanho < strs[0].Length && strs.All(p => tamanho < p.Length && p[tamanho] == strs[0][tamanho])) tamanho++;
        return strs[0][..tamanho];
    }
}
