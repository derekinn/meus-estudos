public class Solution
{
    public int[][] Merge(int[][] intervals)
    {
        var agenda = new List<int[]>();
        foreach (var horario in intervals.OrderBy(h => h[0]))
        {
            if (agenda.Count > 0 && horario[0] <= agenda[^1][1]) agenda[^1][1] = Math.Max(agenda[^1][1], horario[1]);
            else agenda.Add([horario[0], horario[1]]);
        }
        return agenda.ToArray();
    }
}
