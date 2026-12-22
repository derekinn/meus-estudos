import type { Area } from './tipos.ts';
import { artigo, docs, livro, video } from './fontes.ts';

export const linguagem: Area = {
  id: 'csharp', nome: 'Linguagem C#', cor: 'verde',
  temas: [
    {
      id: 'colecoes', nome: 'Coleções',
      resumo: 'Escolher a coleção certa é a diferença entre um código que responde na hora e um que trava com 100 mil registros.',
      secoes: [
        { titulo: 'O que cada uma faz bem', texto: [
          'List<T> guarda itens em ordem e acessa por posição de imediato. Mas perguntar "este item está aqui?" obriga a percorrer tudo.',
          'HashSet<T> e Dictionary<K, V> calculam um número a partir do item (o hash) e vão direto ao lugar dele. Por isso Contains e a busca por chave custam quase o mesmo com 10 ou com 1 milhão de itens.',
          'Stack<T> entrega o último que entrou. Queue<T> entrega o primeiro. PriorityQueue entrega o de menor prioridade.' ] },
        { titulo: 'Veja a diferença', texto: ['Os dois trechos fazem a mesma coisa. O primeiro compara cada nome com todos os anteriores, o segundo não.'],
          codigo: `// 100 mil nomes: bilhões de comparações
var vistos = new List<string>();
foreach (var nome in nomes)
    if (!vistos.Contains(nome)) vistos.Add(nome);

// 100 mil nomes: cerca de 100 mil operações
var unicos = new HashSet<string>();
foreach (var nome in nomes)
    unicos.Add(nome); // devolve false se já existia` },
        { titulo: 'Equals e GetHashCode andam juntos', texto: ['Para o dicionário achar um objeto, objetos iguais precisam ter o mesmo hash. Se você muda um, mude o outro. Um record já faz isso por você.'] },
      ],
      armadilha: 'Usar como chave um objeto que muda depois. O hash muda, o dicionário procura no lugar errado e a chave "some".',
      pratica: 'Pegue uma tela do seu projeto que cruza duas listas com um laço dentro do outro. Troque a busca interna por um Dictionary e meça o tempo antes e depois com Stopwatch.',
      entrevista: 'O que acontece se você usar como chave de um Dictionary um objeto que muda depois?',
      fontes: [
        docs('dotnet/standard/collections/selecting-a-collection-class', 'Selecionando uma classe de coleção'),
        docs('dotnet/csharp/language-reference/builtin-types/collections', 'Coleções na linguagem C#'),
        video('R2i72sSQ-aw', 'C# - Coleções Genéricas - Dictionary', 'Jose Carlos Macoratti'),
        video('SorvBfGJOZc', 'C# - Coleções Genéricas - HashSet', 'Jose Carlos Macoratti'),
      ],
      quiz: [
        { p: 'Você precisa checar 50 mil CPFs contra uma lista de 50 mil bloqueados. Qual estrutura usa para os bloqueados?', o: ['HashSet<string>', 'List<string> ordenada pelo nome', 'Queue<string>', 'string[] com IndexOf'], c: 0, e: 'HashSet responde se o item existe sem percorrer os outros. Nas demais, cada checagem percorre boa parte dos dados.' },
        { p: 'O que HashSet<T>.Add devolve quando o item já existe?', o: ['Lança uma exceção', 'true, e grava de novo', 'false, e não grava', 'A posição do item'], c: 2, e: 'Add devolve false para item repetido. Dá para detectar duplicado com uma única chamada.' },
        { p: 'Duas instâncias são iguais por Equals. O que precisa ser verdade sobre GetHashCode?', o: ['Os hashes devem ser diferentes', 'Os hashes devem ser iguais', 'Não existe relação', 'O hash deve ser o Id'], c: 1, e: 'Se objetos iguais tiverem hashes diferentes, Dictionary e HashSet procuram no lugar errado.' },
        { p: 'Para desfazer a última ação do usuário, qual coleção combina melhor?', o: ['Queue<T>', 'SortedSet<T>', 'Dictionary<K, V>', 'Stack<T>'], c: 3, e: 'Desfazer sempre começa pela ação mais recente, e a Stack entrega o último que entrou.' },
      ],
    },
    {
      id: 'linq', nome: 'LINQ',
      resumo: 'Consultas curtas e legíveis sobre qualquer coleção, desde que você saiba quando elas rodam de verdade.',
      secoes: [
        { titulo: 'A consulta é uma receita', texto: [
          'Escrever Where e Select não executa nada. Você está montando uma receita. Ela roda quando alguém pede os itens: um foreach, ToList(), Count(), First().',
          'Isso se chama execução adiada. Se você percorrer a mesma consulta duas vezes, ela roda duas vezes.' ],
          codigo: `var caros = produtos.Where(p => p.Preco > 100); // nada rodou ainda

Console.WriteLine(caros.Count()); // rodou
foreach (var p in caros) { }      // rodou de novo

var lista = caros.ToList();       // rodou e guardou o resultado` },
        { titulo: 'IEnumerable e IQueryable', texto: [
          'IEnumerable trabalha na memória da aplicação. IQueryable descreve uma consulta que outro lugar vai executar, como o SQL Server por meio do EF Core.',
          'Filtrar antes do ToList() manda o filtro para o banco. Filtrar depois traz a tabela toda e filtra na aplicação.' ],
          codigo: `// O banco devolve só os ativos
var ativos = await db.Clientes.Where(c => c.Ativo).ToListAsync();

// O banco devolve todos, e a aplicação joga fora quase tudo
var ruim = (await db.Clientes.ToListAsync()).Where(c => c.Ativo);` },
      ],
      armadilha: 'Devolver um IEnumerable de um método que já fechou a conexão. A consulta só roda quando alguém percorre, e aí a conexão não existe mais.',
      pratica: 'Procure no seu projeto um ToList() no meio de uma consulta. Mova o filtro para antes dele e compare o SQL gerado no log.',
      entrevista: 'Qual a diferença prática entre filtrar antes e depois de um ToList()?',
      fontes: [
        docs('dotnet/csharp/linq/get-started/introduction-to-linq-queries', 'Introdução a consultas LINQ'),
        docs('dotnet/standard/linq/deferred-execution-lazy-evaluation', 'Execução adiada e avaliação lenta'),
        video('Ru9nMB36EAQ', 'C# - Usando List, ICollection, IEnumerable e IQueryable', 'Jose Carlos Macoratti'),
        video('7-P6Mxl5elg', 'Every Single LINQ Extension Method With Examples', 'Amichai Mantinband', 'en'),
      ],
      quiz: [
        { p: 'Quando esta linha acessa os dados? var q = lista.Where(x => x > 10);', o: ['Na própria linha', 'Quando o programa inicia', 'Quando alguém percorrer q', 'Nunca, sem ToArray()'], c: 2, e: 'Where só monta a consulta. Ela executa quando os itens são pedidos.' },
        { p: 'Você só precisa saber se existe algum pedido pendente. Qual é a melhor opção?', o: ['Where(...).Count() > 0', 'Any(p => p.Pendente)', 'ToList().Count > 0', 'First(...) != null'], c: 1, e: 'Any para no primeiro que encontrar. First lança exceção quando não há nenhum.' },
        { p: 'Qual a diferença entre First e FirstOrDefault?', o: ['First é mais lento', 'FirstOrDefault ordena antes', 'First lança exceção se não achar', 'Só FirstOrDefault aceita filtro'], c: 2, e: 'First exige que exista. FirstOrDefault devolve o valor padrão, como null, quando não encontra.' },
        { p: 'Uma consulta LINQ em memória é percorrida três vezes sem ToList(). Quantas vezes ela executa?', o: ['Três', 'Uma', 'Nenhuma', 'Depende do tipo do item'], c: 0, e: 'Cada percurso executa a consulta de novo. Guarde com ToList() quando for reutilizar.' },
      ],
    },
    {
      id: 'async', nome: 'async e await',
      resumo: 'Permite que o servidor atenda outras pessoas enquanto o banco ou uma API não responde.',
      secoes: [
        { titulo: 'O que acontece no await', texto: [
          'Consultar o banco é, quase sempre, esperar. Sem async, a thread fica parada esperando. Com await, ela é devolvida e atende outra requisição. Quando a resposta chega, o método continua de onde parou.',
          'Por isso async não deixa uma consulta mais rápida. Ele faz o mesmo servidor aguentar mais gente.' ] },
        { titulo: 'Em sequência ou juntas', texto: ['Chamar o método já começa o trabalho. O await só espera. Se as tarefas não dependem uma da outra, comece todas e espere no fim.'],
          codigo: `// 300 ms + 300 ms = 600 ms
var cliente = await BuscarClienteAsync(id);
var saldo = await BuscarSaldoAsync(id);

// cerca de 300 ms no total
var tarefaCliente = BuscarClienteAsync(id);
var tarefaSaldo = BuscarSaldoAsync(id);
await Task.WhenAll(tarefaCliente, tarefaSaldo);` },
        { titulo: 'Não bloqueie', texto: ['.Result e .Wait() prendem a thread. Com muita gente ao mesmo tempo, as threads acabam e o site para de responder, mesmo com o processador livre. Em aplicações com interface, como WinForms, também causam travamento na hora.', 'Aceite um CancellationToken e repasse adiante. Assim, se o usuário fechar a página, o banco para de trabalhar à toa.'] },
      ],
      armadilha: 'Usar o mesmo DbContext em duas consultas com Task.WhenAll. Ele não aceita operações ao mesmo tempo e lança exceção.',
      pratica: 'Procure .Result, .Wait() e async void no seu projeto. Troque por await até chegar ao controller.',
      entrevista: 'async deixa o código mais rápido? Explique.',
      fontes: [
        docs('dotnet/csharp/asynchronous-programming/', 'Programação assíncrona com async e await'),
        docs('dotnet/csharp/asynchronous-programming/async-scenarios', 'Cenários de programação assíncrona'),
        video('sYBhpA-ZEHI', 'C# - Usando async/await', 'Jose Carlos Macoratti'),
        video('lQu-eBIIh-w', '8 await async mistakes that you SHOULD avoid in .NET', 'Nick Chapsas', 'en'),
        artigo('https://github.com/davidfowl/AspNetCoreDiagnosticScenarios/blob/master/AsyncGuidance.md', 'Async Guidance', 'David Fowler, arquiteto do ASP.NET Core', 'en'),
      ],
      quiz: [
        { p: 'O que a thread do servidor faz durante um await de banco de dados?', o: ['Fica parada esperando', 'Atende outro trabalho', 'Executa a consulta', 'É encerrada'], c: 1, e: 'Durante a espera, a thread volta para o conjunto de threads e pode atender outra requisição.' },
        { p: 'Três chamadas independentes de 200 ms cada. Quanto demora, mais ou menos, com Task.WhenAll?', o: ['600 ms', '400 ms', '66 ms', '200 ms'], c: 3, e: 'Elas esperam ao mesmo tempo, então o total fica perto da mais lenta.' },
        { p: 'Por que evitar async void?', o: ['É mais lento que Task', 'Não aceita await dentro', 'Quem chama não pode esperar nem capturar o erro', 'Só funciona no Windows'], c: 2, e: 'Sem uma Task, a exceção escapa e pode derrubar o processo. A exceção à regra são os eventos de interface.' },
        { p: 'Para que serve o CancellationToken em um endpoint?', o: ['Autenticar o usuário', 'Parar o trabalho quando ninguém mais espera a resposta', 'Repetir a chamada em caso de erro', 'Limitar o tamanho da resposta'], c: 1, e: 'Se o cliente desconecta, o token avisa, e você repassa o aviso ao banco e a outras chamadas.' },
      ],
    },
    {
      id: 'tipos', nome: 'Tipos e nulos',
      resumo: 'Um modelo bem escolhido faz o compilador achar erros que hoje você só descobre rodando.',
      secoes: [
        { titulo: 'class, struct e record', texto: [
          'class é referência: duas variáveis podem apontar para o mesmo objeto, e mudar por uma aparece na outra. Duas classes só são iguais se forem o mesmo objeto.',
          'struct é valor: ao atribuir, copia. Serve para coisas pequenas, como uma coordenada.',
          'record compara pelo conteúdo e facilita criar cópias com uma mudança. Combina com DTO e com resultado de consulta.' ],
          codigo: `public record Endereco(string Rua, string Cidade);

var a = new Endereco("Rua 1", "Leopoldina");
var b = new Endereco("Rua 1", "Leopoldina");
Console.WriteLine(a == b);          // True: mesmo conteúdo

var c = a with { Cidade = "Juiz de Fora" }; // cópia alterada` },
        { titulo: 'Nulos sob controle', texto: [
          'Com <Nullable>enable</Nullable> no projeto, string quer dizer "nunca nulo" e string? quer dizer "pode ser nulo". O compilador avisa quando você esquece de checar.',
          'O operador ! cala o aviso, mas não resolve. Use só quando você sabe algo que o compilador não tem como saber.' ],
          codigo: `string? apelido = cliente.Apelido;
var saudacao = apelido ?? cliente.Nome;   // se for nulo, usa o nome
var tamanho = apelido?.Length ?? 0;       // só acessa se existir` },
      ],
      armadilha: 'Criar uma struct grande e mutável. Cada passagem copia tudo, e você altera a cópia achando que alterou o original.',
      pratica: 'Ative Nullable em um projeto pequeno e resolva todos os avisos sem usar !.',
      entrevista: 'Quando você escolheria um record em vez de uma class?',
      fontes: [
        docs('dotnet/csharp/fundamentals/types/', 'O sistema de tipos do C#'),
        docs('dotnet/csharp/fundamentals/types/records', 'Registros (records) em C#'),
        video('zQS29AD7epQ', 'C# Classes, Structs, Records: Are you using the right type?', 'Mark Inman', 'en'),
        livro('https://csharpindepth.com/', 'C# in Depth', 'Jon Skeet', 'en'),
      ],
      quiz: [
        { p: 'Dois records têm os mesmos valores em todas as propriedades. O que a == b devolve?', o: ['true', 'false', 'Erro de compilação', 'Depende do GetHashCode manual'], c: 0, e: 'Record compara por conteúdo. Uma class comum compararia se é o mesmo objeto.' },
        { p: 'Você passa uma struct para um método, que altera um campo dela. O que acontece com a original?', o: ['Também muda', 'Fica igual, porque foi copiada', 'Vira null', 'O compilador impede sempre'], c: 1, e: 'Struct é copiada na passagem, a não ser que você use ref.' },
        { p: 'O que faz a expressão nome ?? "Sem nome"?', o: ['Compara os dois textos', 'Junta os dois textos', 'Usa "Sem nome" se nome for null', 'Lança exceção se nome for null'], c: 2, e: '?? devolve o lado direito só quando o esquerdo é null.' },
        { p: 'Com Nullable ativado, o que string? comunica?', o: ['Que o texto é opcional na tela', 'Que o texto é somente leitura', 'Que a variável é uma struct', 'Que o valor pode ser null'], c: 3, e: 'O ? avisa quem usa, e o compilador, que é preciso checar antes de acessar.' },
      ],
    },
  ],
};

export const dados: Area = {
  id: 'dados', nome: 'SQL e EF Core', cor: 'azul',
  temas: [
    {
      id: 'consultas', nome: 'Consultas SQL',
      resumo: 'Deixar o banco juntar, filtrar e somar costuma ser muito mais rápido do que trazer tudo para a aplicação.',
      secoes: [
        { titulo: 'INNER e LEFT JOIN', texto: [
          'INNER JOIN devolve só as linhas que têm par nas duas tabelas. LEFT JOIN mantém todas da tabela da esquerda e preenche com NULL onde não há par.',
          'Um pedido com três itens vira três linhas no resultado. Se o total parece multiplicado, quase sempre é um JOIN repetindo linhas antes da soma.' ],
          codigo: `SELECT d.Nome, COUNT(f.Id) AS Pessoas
FROM Departamentos d
LEFT JOIN Funcionarios f ON f.DepartamentoId = d.Id
GROUP BY d.Id, d.Nome; -- departamento vazio aparece com 0`, linguagem: 'sql' },
        { titulo: 'Funções de janela', texto: ['GROUP BY junta linhas. Uma função de janela calcula sobre um grupo sem juntar, então você vê a linha e o cálculo lado a lado. É assim que se faz ranking, total acumulado e "os três primeiros de cada grupo".'],
          codigo: `SELECT Nome, DepartamentoId, Salario,
       ROW_NUMBER() OVER (PARTITION BY DepartamentoId
                          ORDER BY Salario DESC) AS Posicao
FROM Funcionarios;`, linguagem: 'sql' },
      ],
      armadilha: 'Filtrar a tabela da direita no WHERE depois de um LEFT JOIN. O filtro elimina os NULL e o LEFT JOIN vira INNER. Coloque a condição no ON.',
      pratica: 'Escreva uma consulta que liste, para cada departamento, os três funcionários com mais horas extras no mês. Sem usar C# para nada.',
      entrevista: 'Por que um LEFT JOIN pode se comportar como INNER JOIN por causa do WHERE?',
      fontes: [
        docs('sql/relational-databases/performance/joins', 'Junções no SQL Server'),
        docs('sql/t-sql/functions/row-number-transact-sql', 'ROW_NUMBER (Transact-SQL)'),
        video('_BNnztV-Bn4', 'Como consultar dados com INNER, LEFT e RIGHT JOIN no SQL Server', 'Everton Oliveira'),
        video('uxR7xyHMR0A', 'SQL - ROW_NUMBER e Window Functions (Funções de Janela)', 'Aprendiz Moderno'),
      ],
      quiz: [
        { p: 'Você quer todos os clientes, inclusive os que nunca compraram. Qual junção usa, partindo de Clientes?', o: ['INNER JOIN Pedidos', 'LEFT JOIN Pedidos', 'CROSS JOIN Pedidos', 'JOIN Pedidos com DISTINCT'], c: 1, e: 'LEFT JOIN mantém todos os clientes e traz NULL onde não há pedido.' },
        { p: 'Qual cláusula filtra depois de agrupar?', o: ['WHERE', 'ORDER BY', 'ON', 'HAVING'], c: 3, e: 'WHERE filtra linhas antes do agrupamento. HAVING filtra os grupos prontos.' },
        { p: 'Salários 100, 90, 90 e 80. Qual função numera 1, 2, 2, 3?', o: ['DENSE_RANK', 'RANK', 'ROW_NUMBER', 'NTILE(4)'], c: 0, e: 'DENSE_RANK não pula números depois do empate. RANK daria 1, 2, 2, 4.' },
        { p: 'O que WHERE Email = NULL encontra?', o: ['Todos os e-mails vazios', 'Todos os nulos', 'Nenhuma linha', 'Dá erro de sintaxe'], c: 2, e: 'Comparar com NULL nunca é verdadeiro. O certo é IS NULL.' },
      ],
    },
    {
      id: 'indices', nome: 'Índices e plano',
      resumo: 'O índice evita ler a tabela inteira. O plano de execução mostra se ele está sendo usado.',
      secoes: [
        { titulo: 'Como um índice ajuda', texto: [
          'Pense no índice de um livro: as palavras estão em ordem, então você acha a página em poucos passos. O banco faz o mesmo com uma árvore ordenada.',
          'O índice clusterizado é a própria tabela, guardada na ordem da chave, e por isso só existe um. Os não clusterizados são cópias ordenadas de algumas colunas, que apontam para a linha.' ],
          codigo: `CREATE INDEX IX_HorasExtras_Funcionario_Dia
ON HorasExtras (FuncionarioId, Dia)
INCLUDE (Horas);

-- Usa o índice: começa pela primeira coluna
SELECT Dia, Horas FROM HorasExtras
WHERE FuncionarioId = 42 AND Dia >= '20261001';`, linguagem: 'sql' },
        { titulo: 'Lendo o plano', texto: [
          'No SQL Server Management Studio, Ctrl+M liga o plano de execução real. Procure as setas grossas e os operadores mais caros.',
          'Seek vai direto ao trecho certo. Scan lê tudo. Scan em tabela pequena é normal; em tabela grande, com poucas linhas de resultado, é sinal de índice faltando.' ] },
        { titulo: 'O preço', texto: ['Cada índice precisa ser atualizado a cada INSERT, UPDATE e DELETE, e ocupa espaço. Crie para consultas que existem, não para todas as colunas.'] },
      ],
      armadilha: 'Aplicar função na coluna do filtro. WHERE YEAR(Dia) = 2026 impede a busca direta no índice. Prefira Dia >= \'20260101\' AND Dia < \'20270101\'.',
      pratica: 'Crie uma tabela com 1 milhão de linhas, ache uma consulta lenta, veja o plano e crie o índice. Anote as leituras com SET STATISTICS IO ON, antes e depois.',
      entrevista: 'Por que não criar um índice em cada coluna?',
      fontes: [
        docs('sql/relational-databases/sql-server-index-design-guide', 'Guia de design de índices do SQL Server'),
        docs('sql/relational-databases/performance/execution-plans', 'Planos de execução'),
        video('e9axb1onfxc', 'SQL Server Intermediário (Aula 19) - Diferenças entre índices', 'Zurubabel'),
        video('5gFKWp5qga8', 'Performance Tuning - Plano de execução', 'Iniciativa DBA'),
        artigo('https://use-the-index-luke.com/', 'Use The Index, Luke', 'Markus Winand', 'en'),
      ],
      quiz: [
        { p: 'Quantos índices clusterizados uma tabela pode ter?', o: ['Um', 'Dois', 'Um por coluna', 'Quantos quiser'], c: 0, e: 'O clusterizado define a ordem em que a própria tabela é guardada, então só cabe um.' },
        { p: 'Existe índice em (Cidade, Nome). Qual filtro aproveita melhor?', o: ['WHERE Nome = \'Ana\'', 'WHERE Nome LIKE \'%na\'', 'WHERE Cidade = \'Leopoldina\'', 'WHERE UPPER(Nome) = \'ANA\''], c: 2, e: 'O índice está ordenado primeiro por Cidade. Sem ela, não dá para ir direto ao trecho.' },
        { p: 'O plano mostra um Scan em uma tabela de 5 milhões de linhas para devolver 10. O que isso sugere?', o: ['Que o banco está saudável', 'Que falta um índice para esse filtro', 'Que a tabela está corrompida', 'Que falta memória'], c: 1, e: 'O banco leu tudo para achar pouca coisa. Um índice no filtro permitiria um Seek.' },
        { p: 'Qual é o custo de ter muitos índices?', o: ['Consultas param de funcionar', 'A tabela perde a chave primária', 'O SQL Server limita a 5', 'Gravações ficam mais lentas'], c: 3, e: 'Cada gravação precisa atualizar todos os índices envolvidos, além do espaço que ocupam.' },
      ],
    },
    {
      id: 'transacoes', nome: 'Transações e concorrência',
      resumo: 'Aqui moram os bugs que só aparecem com duas pessoas ao mesmo tempo, como o registro duplicado.',
      secoes: [
        { titulo: 'Tudo ou nada', texto: ['Uma transação agrupa comandos: ou todos valem, ou nenhum. Se você grava a lista e depois os itens, um erro no meio não pode deixar uma lista vazia. No EF Core, um SaveChanges já é uma transação.'] },
        { titulo: 'O clique duplo', texto: [
          'Duas requisições iguais chegam juntas. As duas perguntam "já existe?", as duas ouvem "não" e as duas gravam. Checar antes não resolve, porque há um intervalo entre a checagem e a gravação.',
          'Desabilitar o botão melhora a experiência, mas não protege: a rede pode repetir o envio e o usuário pode ter duas abas. A garantia vem do banco, com um índice único.' ],
          codigo: `CREATE UNIQUE INDEX UX_Listas_Chave ON Listas (ChaveEnvio);

// C#: a segunda gravação falha, e você trata
try { await db.SaveChangesAsync(); }
catch (DbUpdateException e)
    when (e.InnerException is SqlException { Number: 2601 or 2627 })
{
    return await db.Listas.SingleAsync(l => l.ChaveEnvio == chave);
}` },
        { titulo: 'Duas pessoas editando', texto: ['Ana e Bruno abrem o mesmo cadastro. Ana salva, Bruno salva depois e apaga a mudança da Ana sem saber. Com concorrência otimista, uma coluna de versão (rowversion) faz o banco recusar a gravação do Bruno, e você avisa que o registro mudou.'] },
      ],
      armadilha: 'Deixar uma transação aberta enquanto chama uma API externa. Os bloqueios ficam presos e o resto do sistema espera junto.',
      pratica: 'Escreva um teste que dispara duas gravações iguais com Task.WhenAll e mostre a duplicação. Depois crie o índice único e veja o teste passar.',
      entrevista: 'Por que desabilitar o botão na tela não resolve o clique duplo?',
      fontes: [
        docs('ef/core/saving/transactions', 'Usando transações no EF Core'),
        docs('ef/core/saving/concurrency', 'Tratando conflitos de concorrência'),
        docs('sql/t-sql/statements/set-transaction-isolation-level-transact-sql', 'Níveis de isolamento (Transact-SQL)'),
        video('1JBqEcmTlh0', 'Níveis de Isolamento em Banco de Dados', 'Uiliane Silva'),
        video('HnB1e21tuvA', 'Performance de Bancos de Dados: DeadLocks', 'SQL Cerebro - Luis Renato de Souza'),
      ],
      quiz: [
        { p: 'Qual opção garante que dois envios iguais e simultâneos não gravem duas linhas?', o: ['Desabilitar o botão', 'Consultar antes de inserir', 'Índice único no banco', 'Aumentar o timeout'], c: 2, e: 'Só o banco enxerga as duas gravações ao mesmo tempo e consegue recusar a segunda.' },
        { p: 'O que é uma operação idempotente?', o: ['A que roda em paralelo', 'A que dá o mesmo resultado se repetida', 'A que nunca falha', 'A que usa transação'], c: 1, e: 'Repetir o mesmo pedido não cria um efeito novo. Uma chave de envio ajuda a conseguir isso.' },
        { p: 'Duas transações esperam uma pela outra para sempre. Como o SQL Server resolve?', o: ['Escolhe uma, cancela e devolve erro 1205', 'Reinicia o banco', 'Espera até alguém intervir', 'Executa as duas sem bloqueio'], c: 0, e: 'Isso é um deadlock. A transação escolhida como vítima recebe o erro 1205 e pode ser repetida.' },
        { p: 'Para que serve uma coluna rowversion?', o: ['Contar as linhas da tabela', 'Guardar a data de criação', 'Ordenar os resultados', 'Detectar que a linha mudou desde a leitura'], c: 3, e: 'O valor muda a cada atualização. Se ele não bate na hora de gravar, alguém alterou antes.' },
      ],
    },
    {
      id: 'efcore', nome: 'EF Core',
      resumo: 'Ele escreve o SQL por você, mas quem responde pelo SQL é você.',
      secoes: [
        { titulo: 'O problema N+1', texto: ['Você busca 100 pedidos em uma consulta e, dentro do laço, acessa o cliente de cada um. Com carregamento lento, são mais 100 consultas. Em desenvolvimento, com 5 registros, ninguém percebe.'],
          codigo: `// 1 consulta + 1 por pedido
foreach (var p in await db.Pedidos.ToListAsync())
    Console.WriteLine(p.Cliente.Nome);

// 1 consulta, só com as colunas que a tela usa
var linhas = await db.Pedidos
    .Select(p => new { p.Numero, Cliente = p.Cliente.Nome })
    .ToListAsync();` },
        { titulo: 'Rastreamento', texto: ['Por padrão, o EF guarda uma cópia de cada entidade para saber o que mudou no SaveChanges. Em uma tela só de leitura, isso é desperdício. AsNoTracking() desliga, e projetar com Select já não rastreia.'] },
        { titulo: 'Veja o SQL', texto: ['Ligue o log durante o desenvolvimento. É a forma mais rápida de achar N+1, filtro que não foi para o banco e colunas demais.'],
          codigo: `options.UseSqlServer(conexao)
       .LogTo(Console.WriteLine, LogLevel.Information);` },
      ],
      armadilha: 'Encadear vários Include de coleções. As linhas se multiplicam entre si. Veja AsSplitQuery ou projete só o necessário.',
      pratica: 'Ligue o log de SQL, abra a tela mais pesada do seu projeto e conte as consultas. Reduza esse número e anote o antes e o depois.',
      entrevista: 'O que é N+1 e como você descobriria um em produção?',
      fontes: [
        docs('ef/core/performance/efficient-querying', 'Consultas eficientes no EF Core'),
        docs('ef/core/querying/tracking', 'Consultas com e sem rastreamento'),
        docs('ef/core/managing-schemas/migrations/', 'Visão geral de migrations'),
        artigo('https://milanjovanovic.tech/blog/n-plus-one-query-ef-core', 'N+1 Query Problem in EF Core', 'Milan Jovanović', 'en'),
        video('8cH0mUdaV_s', 'N+1 Query Problem with a custom EF Core detector!', 'Hamed Fathi', 'en'),
      ],
      quiz: [
        { p: 'Uma listagem faz 1 consulta para os pedidos e mais 1 para o cliente de cada pedido. Como se chama?', o: ['Deadlock', 'Problema N+1', 'Explosão cartesiana', 'Leitura suja'], c: 1, e: 'São N consultas a mais, uma por item. Include ou uma projeção resolvem.' },
        { p: 'Quando usar AsNoTracking()?', o: ['Antes de atualizar um registro', 'Em toda consulta com Include', 'Em leituras que não vão alterar nada', 'Para evitar deadlock'], c: 2, e: 'Sem rastreamento, o EF gasta menos memória e tempo. Mas alterações nessas entidades não são salvas.' },
        { p: 'Qual consulta traz menos dados do banco?', o: ['Select só com os campos da tela', 'Include de tudo que pode precisar', 'ToList() e depois Select', 'Find em cada id'], c: 0, e: 'A projeção vira um SELECT com poucas colunas.' },
        { p: 'Para que servem as migrations?', o: ['Copiar dados entre servidores', 'Trocar de banco sem mudar código', 'Fazer backup do banco', 'Versionar mudanças na estrutura do banco'], c: 3, e: 'Cada migration descreve uma mudança e vai para o Git junto com o código que depende dela.' },
      ],
    },
  ],
};
