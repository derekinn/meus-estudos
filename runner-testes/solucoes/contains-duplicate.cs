public class Solution
{
    public bool ContainsDuplicate(int[] nums)
    {
        var vistos = new HashSet<int>();
        foreach (var n in nums)
            if (!vistos.Add(n)) return true;
        return false;
    }
}
