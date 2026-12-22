public class Solution
{
    public bool IsPalindrome(string s)
    {
        int inicio = 0, fim = s.Length - 1;
        while (inicio < fim)
        {
            if (!char.IsLetterOrDigit(s[inicio])) inicio++;
            else if (!char.IsLetterOrDigit(s[fim])) fim--;
            else if (char.ToLowerInvariant(s[inicio++]) != char.ToLowerInvariant(s[fim--])) return false;
        }
        return true;
    }
}
