public class Solution
{
    private const int MinutosPorDia = 24 * 60;

    public int MinutosTrabalhados(string entrada, string saida)
    {
        var duracao = EmMinutos(saida) - EmMinutos(entrada);
        return duracao < 0 ? duracao + MinutosPorDia : duracao;
    }

    private static int EmMinutos(string horario)
    {
        var partes = horario.Split(':');
        return int.Parse(partes[0]) * 60 + int.Parse(partes[1]);
    }
}
