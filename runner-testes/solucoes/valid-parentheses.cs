public class Solution
{
    public bool IsValid(string s)
    {
        var esperados = new Stack<char>();
        foreach (var simbolo in s)
        {
            if (simbolo == '(') esperados.Push(')');
            else if (simbolo == '[') esperados.Push(']');
            else if (simbolo == '{') esperados.Push('}');
            else if (esperados.Count == 0 || esperados.Pop() != simbolo) return false;
        }
        return esperados.Count == 0;
    }
}
