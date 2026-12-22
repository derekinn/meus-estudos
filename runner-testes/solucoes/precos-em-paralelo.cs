public class Solution
{
    public async Task<int> SomarAsync(int[] ids, Func<int, Task<int>> buscar)
    {
        var precos = await Task.WhenAll(ids.Select(buscar));
        return precos.Sum();
    }
}
