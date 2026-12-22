public class Solution
{
    public int FindKthLargest(int[] nums, int k)
    {
        var maiores = new PriorityQueue<int, int>();
        foreach (var n in nums)
        {
            maiores.Enqueue(n, n);
            if (maiores.Count > k) maiores.Dequeue();
        }
        return maiores.Peek();
    }
}
