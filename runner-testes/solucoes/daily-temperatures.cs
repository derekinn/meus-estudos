public class Solution
{
    public int[] DailyTemperatures(int[] temperatures)
    {
        var espera = new int[temperatures.Length];
        var pendentes = new Stack<int>();
        for (var dia = 0; dia < temperatures.Length; dia++)
        {
            while (pendentes.Count > 0 && temperatures[pendentes.Peek()] < temperatures[dia])
            {
                var anterior = pendentes.Pop();
                espera[anterior] = dia - anterior;
            }
            pendentes.Push(dia);
        }
        return espera;
    }
}
