public class Solution
{
    public bool CanFinish(int numCourses, int[][] prerequisites)
    {
        var liberaQuais = Enumerable.Range(0, numCourses).Select(_ => new List<int>()).ToArray();
        var faltam = new int[numCourses];
        foreach (var par in prerequisites)
        {
            liberaQuais[par[1]].Add(par[0]);
            faltam[par[0]]++;
        }
        var fila = new Queue<int>(Enumerable.Range(0, numCourses).Where(curso => faltam[curso] == 0));
        var feitos = 0;
        while (fila.TryDequeue(out var curso))
        {
            feitos++;
            foreach (var proximo in liberaQuais[curso])
                if (--faltam[proximo] == 0) fila.Enqueue(proximo);
        }
        return feitos == numCourses;
    }
}
