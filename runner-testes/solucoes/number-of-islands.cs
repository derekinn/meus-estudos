public class Solution
{
    public int NumIslands(char[][] grid)
    {
        var ilhas = 0;
        var fila = new Queue<(int Linha, int Coluna)>();
        for (var linha = 0; linha < grid.Length; linha++)
        for (var coluna = 0; coluna < grid[0].Length; coluna++)
        {
            if (grid[linha][coluna] != '1') continue;
            ilhas++;
            grid[linha][coluna] = '0';
            fila.Enqueue((linha, coluna));
            while (fila.TryDequeue(out var atual))
                foreach (var (x, y) in new[] { (atual.Linha + 1, atual.Coluna), (atual.Linha - 1, atual.Coluna), (atual.Linha, atual.Coluna + 1), (atual.Linha, atual.Coluna - 1) })
                {
                    if (x < 0 || y < 0 || x >= grid.Length || y >= grid[0].Length || grid[x][y] != '1') continue;
                    grid[x][y] = '0';
                    fila.Enqueue((x, y));
                }
        }
        return ilhas;
    }
}
