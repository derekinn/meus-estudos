public class Solution
{
    public IList<IList<string>> GroupAnagrams(string[] strs)
    {
        return strs
            .GroupBy(palavra => string.Concat(palavra.Order()))
            .Select(grupo => (IList<string>)grupo.ToList())
            .ToList();
    }
}
