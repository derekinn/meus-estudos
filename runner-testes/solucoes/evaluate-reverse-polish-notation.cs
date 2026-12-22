public class Solution
{
    public int EvalRPN(string[] tokens)
    {
        var operacoes = new Dictionary<string, Func<int, int, int>>
        {
            ["+"] = (a, b) => a + b, ["-"] = (a, b) => a - b, ["*"] = (a, b) => a * b, ["/"] = (a, b) => a / b
        };
        var pilha = new Stack<int>();
        foreach (var token in tokens)
        {
            if (operacoes.TryGetValue(token, out var operacao))
            {
                var direita = pilha.Pop();
                pilha.Push(operacao(pilha.Pop(), direita));
            }
            else pilha.Push(int.Parse(token));
        }
        return pilha.Pop();
    }
}
