public class Solution
{
    public string[] Resumir(string[] lancamentos)
    {
        var cultura = System.Globalization.CultureInfo.InvariantCulture;
        return lancamentos
            .Select(linha => linha.Split(';'))
            .GroupBy(partes => partes[0], partes => decimal.Parse(partes[1].Replace(',', '.'), cultura))
            .Select(grupo => (Departamento: grupo.Key, Total: grupo.Sum()))
            .OrderByDescending(resumo => resumo.Total)
            .ThenBy(resumo => resumo.Departamento)
            .Select(resumo => $"{resumo.Departamento}: {resumo.Total.ToString("0.0", cultura).Replace('.', ',')}")
            .ToArray();
    }
}
