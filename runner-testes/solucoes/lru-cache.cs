public class LRUCache
{
    private readonly int _capacidade;
    private readonly LinkedList<(int Chave, int Valor)> _uso = new();
    private readonly Dictionary<int, LinkedListNode<(int Chave, int Valor)>> _nos = new();

    public LRUCache(int capacity) => _capacidade = capacity;

    public int Get(int key)
    {
        if (!_nos.TryGetValue(key, out var no)) return -1;
        _uso.Remove(no);
        _uso.AddFirst(no);
        return no.Value.Valor;
    }

    public void Put(int key, int value)
    {
        if (_nos.TryGetValue(key, out var existente)) _uso.Remove(existente);
        _nos[key] = _uso.AddFirst((key, value));
        if (_nos.Count <= _capacidade) return;
        _nos.Remove(_uso.Last!.Value.Chave);
        _uso.RemoveLast();
    }
}
