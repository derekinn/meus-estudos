public class Solution
{
    public int MajorityElement(int[] nums)
    {
        int candidato = 0, votos = 0;
        foreach (var n in nums)
        {
            if (votos == 0) candidato = n;
            votos += n == candidato ? 1 : -1;
        }
        return candidato;
    }
}
