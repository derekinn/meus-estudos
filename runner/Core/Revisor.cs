using System.Text.Json.Nodes;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace MeusEstudos;

/// <summary>
/// Lê o código como em um code review. Aponta o ponto e faz uma pergunta,
/// sem entregar a correção pronta.
/// </summary>
public static class Revisor
{
    private static readonly HashSet<string> CurtosAceitos =
        ["i", "j", "k", "n", "m", "x", "y", "a", "b", "c", "s", "t", "l", "r", "p", "q", "_"];

    public static JsonArray Revisar(CSharpCompilation compilacao, SyntaxTree arvore)
    {
        var notas = new List<(int Linha, string Tipo, string Texto)>();
        var raiz = arvore.GetRoot();
        var modelo = compilacao.GetSemanticModel(arvore);
        int Linha(SyntaxNode n) => n.GetLocation().GetLineSpan().StartLinePosition.Line + 1;
        void Nota(SyntaxNode n, string tipo, string texto) => notas.Add((Linha(n), tipo, texto));
        static bool Laco(SyntaxNode n) => n is ForStatementSyntax or ForEachStatementSyntax or WhileStatementSyntax or DoStatementSyntax;
        // A expressão de um foreach (foreach (x in EXPRESSAO)) roda uma vez só, então não conta como "dentro do laço".
        static bool EmLaco(SyntaxNode n) => n.Ancestors().TakeWhile(a => a is not MethodDeclarationSyntax)
            .Any(a => Laco(a) && !(a is ForEachStatementSyntax f && f.Expression.FullSpan.Contains(n.Span)));
        string Tipo(ExpressionSyntax e) => modelo.GetTypeInfo(e).Type?.OriginalDefinition.ToDisplayString() ?? "";

        foreach (var laco in raiz.DescendantNodes().Where(Laco))
        {
            var fundo = laco.Ancestors().TakeWhile(a => a is not MethodDeclarationSyntax).Count(Laco);
            if (fundo == 2) Nota(laco, "eficiencia", "Aqui há três laços, um dentro do outro. O mais interno refaz algum trabalho que você poderia guardar?");
        }

        foreach (var c in raiz.DescendantNodes().OfType<InvocationExpressionSyntax>())
        {
            if (c.Expression is not MemberAccessExpressionSyntax acesso) continue;
            var nome = acesso.Name.Identifier.Text;
            var dono = Tipo(acesso.Expression);
            if (nome is "Contains" or "IndexOf" && EmLaco(c) && (dono.StartsWith("System.Collections.Generic.List<") || dono.EndsWith("[]")))
                Nota(c, "eficiencia", $"{nome} em lista ou array percorre tudo, e aqui isso se repete a cada volta. Qual coleção responde \"já vi este?\" sem percorrer?");
            if (nome is "RemoveAt" or "Insert" && EmLaco(c) && c.ArgumentList.Arguments.FirstOrDefault()?.ToString() == "0" && dono.StartsWith("System.Collections.Generic.List<"))
                Nota(c, "eficiencia", "Mexer no início de uma List desloca todos os itens. Uma fila resolveria melhor?");
            if (nome is "OrderBy" or "Sort" && EmLaco(c))
                Nota(c, "eficiencia", "A ordenação está dentro do laço. Ela precisa mesmo acontecer a cada volta?");
            if (dono == "System.Console" && nome.StartsWith("Write"))
                Nota(c, "clareza", "Sobrou um Console de depuração. Tire antes de entregar.");
            if (nome == "Count" && c.Parent is BinaryExpressionSyntax b && (b.Right.ToString() == "0" || b.Left.ToString() == "0"))
                Nota(c, "clareza", "Para saber se existe algum item, Any() diz melhor o que você quer e para no primeiro.");
        }

        foreach (var atrib in raiz.DescendantNodes().OfType<AssignmentExpressionSyntax>())
            if (atrib.IsKind(SyntaxKind.AddAssignmentExpression) && EmLaco(atrib) && Tipo(atrib.Left) == "string")
                Nota(atrib, "eficiencia", "Somar texto em laço cria uma string nova a cada volta. O que o .NET oferece para montar texto aos poucos?");

        foreach (var bin in raiz.DescendantNodes().OfType<BinaryExpressionSyntax>())
            if ((bin.IsKind(SyntaxKind.EqualsExpression) || bin.IsKind(SyntaxKind.NotEqualsExpression))
                && (bin.Right.IsKind(SyntaxKind.TrueLiteralExpression) || bin.Right.IsKind(SyntaxKind.FalseLiteralExpression)))
                Nota(bin, "clareza", "Comparar com true ou false é redundante. A própria expressão já é a condição.");

        foreach (var c in raiz.DescendantNodes().OfType<CatchClauseSyntax>())
            if (c.Block.Statements.Count == 0) Nota(c, "clareza", "Este catch vazio esconde o erro. Como você descobriria a falha depois?");

        foreach (var s in raiz.DescendantNodes().OfType<IfStatementSyntax>())
            if (s.Else is not null && SoRetornaBool(s.Statement) && SoRetornaBool(s.Else.Statement))
                Nota(s, "clareza", "O if só devolve true ou false. Dá para devolver a condição direto?");

        foreach (var m in raiz.DescendantNodes().OfType<MethodDeclarationSyntax>())
        {
            var linhas = m.GetLocation().GetLineSpan();
            var tamanho = linhas.EndLinePosition.Line - linhas.StartLinePosition.Line + 1;
            if (tamanho > 45) Nota(m, "clareza", $"{m.Identifier.Text} tem {tamanho} linhas. Que parte merece virar um método com nome próprio?");
            var caminhos = 1 + m.DescendantNodes().Count(n => Laco(n) || n is IfStatementSyntax or ConditionalExpressionSyntax or CaseSwitchLabelSyntax or CatchClauseSyntax
                || n.IsKind(SyntaxKind.LogicalAndExpression) || n.IsKind(SyntaxKind.LogicalOrExpression));
            if (caminhos > 12) Nota(m, "clareza", $"{m.Identifier.Text} tem {caminhos} caminhos possíveis. Fica difícil testar todos. Dá para separar?");
        }

        var vagos = raiz.DescendantNodes().OfType<VariableDeclaratorSyntax>()
            .Where(v => v.Identifier.Text.Length == 1 && !CurtosAceitos.Contains(v.Identifier.Text)
                || v.Identifier.Text is "aux" or "temp" or "tmp" or "teste" or "var1" or "aaa")
            .ToList();
        if (vagos.Count > 0)
            Nota(vagos[0], "clareza", $"O nome {vagos[0].Identifier.Text} não conta o que a variável guarda. Que nome dispensaria um comentário?");

        foreach (var d in compilacao.GetDiagnostics().Where(d => d.Location.SourceTree == arvore && d.Id is "CS0219" or "CS0168" or "CS0162"))
        {
            var linha = d.Location.GetLineSpan().StartLinePosition.Line + 1;
            if (d.Location.SourceTree == arvore)
                notas.Add((linha, "clareza", d.Id == "CS0162" ? "Este trecho nunca é executado." : "Esta variável é criada e nunca usada."));
        }

        var saida = new JsonArray();
        foreach (var (linha, tipo, texto) in notas.DistinctBy(n => (n.Linha, n.Texto)).OrderBy(n => n.Linha).Take(8))
            saida.Add((JsonNode)new JsonObject { ["linha"] = linha, ["tipo"] = tipo, ["texto"] = texto });
        return saida;
    }

    private static bool SoRetornaBool(StatementSyntax s)
    {
        var unico = s is BlockSyntax { Statements.Count: 1 } b ? b.Statements[0] : s;
        return unico is ReturnStatementSyntax { Expression: LiteralExpressionSyntax l }
            && (l.IsKind(SyntaxKind.TrueLiteralExpression) || l.IsKind(SyntaxKind.FalseLiteralExpression));
    }
}
