import type { Area } from './tipos.ts';
import { artigo, docs, livro, video } from './fontes.ts';

export const web: Area = {
  id: 'web', nome: 'ASP.NET Core', cor: 'marrom',
  temas: [
    {
      id: 'di', nome: 'Injeção de dependência',
      resumo: 'O framework inteiro é montado em cima dela. Entender o tempo de vida evita bugs que só aparecem com gente usando.',
      secoes: [
        { titulo: 'Receber em vez de criar', texto: ['Quando uma classe dá new em tudo de que precisa, fica presa àquelas implementações. Quando recebe pelo construtor, quem monta a aplicação decide. No teste, você entrega uma versão falsa.'],
          codigo: `public class FechamentoService(IRelogio relogio, AppDbContext db)
{
    public Task FecharAsync() { /* usa relogio.Agora, não DateTime.Now */ }
}

builder.Services.AddScoped<FechamentoService>();
builder.Services.AddSingleton<IRelogio, RelogioDoSistema>();` },
        { titulo: 'Os três tempos de vida', texto: [
          'Transient: um novo a cada vez que alguém pede. Scoped: um por requisição, compartilhado por todos dentro dela. Singleton: um só enquanto a aplicação estiver no ar.',
          'O DbContext é scoped: todos os serviços da requisição veem as mesmas mudanças, e duas requisições não se misturam.' ] },
      ],
      armadilha: 'Um singleton que recebe um serviço scoped. O scoped fica preso para sempre e passa a ser dividido entre usuários. Em desenvolvimento, o ASP.NET Core avisa com uma exceção.',
      pratica: 'Registre um serviço com um Guid nos três tempos de vida, mostre os valores na tela e recarregue. Explique o que mudou.',
      entrevista: 'O que dá errado quando um singleton recebe um serviço scoped?',
      fontes: [
        docs('aspnet/core/fundamentals/dependency-injection', 'Injeção de dependência no ASP.NET Core'),
        docs('dotnet/core/extensions/dependency-injection/overview', 'Injeção de dependência no .NET'),
        video('9n0jOl7L9oM', 'Como funciona a Injeção de Dependência no .NET', 'balta'),
        video('So8vV_pV17U', 'Injeção de dependência em .NET: funcionamento e cenários de uso', 'Canal dotNET'),
      ],
      quiz: [
        { p: 'Qual tempo de vida o AddDbContext usa por padrão?', o: ['Transient', 'Scoped', 'Singleton', 'Um por thread'], c: 1, e: 'Um contexto por requisição, para que todos os serviços dela compartilhem as mesmas mudanças.' },
        { p: 'Um serviço guarda o usuário logado em um campo e foi registrado como singleton. O que pode acontecer?', o: ['Nada, cada usuário tem o seu', 'O serviço é recriado a cada login', 'O compilador acusa erro', 'Um usuário vê dados de outro'], c: 3, e: 'Há uma única instância para todos, então o último valor gravado vale para todo mundo.' },
        { p: 'Qual a principal vantagem de receber uma interface no construtor?', o: ['O código roda mais rápido', 'Dá para trocar a implementação, inclusive no teste', 'A classe passa a ser singleton', 'Dispensa registrar o serviço'], c: 1, e: 'A classe depende do contrato, e quem monta a aplicação escolhe a implementação.' },
        { p: 'Um serviço leve e sem estado é pedido em dois lugares da mesma requisição. Com Transient, quantas instâncias existem?', o: ['Duas', 'Uma', 'Uma por aplicação', 'Nenhuma até o fim'], c: 0, e: 'Transient cria uma nova a cada pedido, mesmo dentro da mesma requisição.' },
      ],
    },
    {
      id: 'pipeline', nome: 'Pipeline e erros',
      resumo: 'Toda requisição passa por uma fila de etapas. Conhecer a ordem resolve metade dos mistérios de uma aplicação web.',
      secoes: [
        { titulo: 'Uma fila de ida e volta', texto: ['Cada middleware pode agir antes, chamar o próximo e agir depois, na volta. Se não chamar o próximo, a requisição para ali. Por isso a ordem no Program.cs importa: autenticação precisa vir antes de autorização, e o tratamento de erro vem primeiro, para enxergar tudo que vem depois.'],
          codigo: `app.Use(async (contexto, proximo) =>
{
    var relogio = Stopwatch.StartNew();
    await proximo(contexto);              // segue a fila
    if (relogio.ElapsedMilliseconds > 500)
        app.Logger.LogWarning("{Rota} levou {Ms} ms",
            contexto.Request.Path, relogio.ElapsedMilliseconds);
});` },
        { titulo: 'Erro em um lugar só', texto: ['Em vez de try/catch em cada controller, trate no pipeline. AddProblemDetails e UseExceptionHandler devolvem um formato padrão, e você registra o detalhe no log. O usuário recebe um código para informar ao suporte, nunca o stack trace.'],
          codigo: `builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler();
app.UseStatusCodePages();` },
      ],
      armadilha: 'Capturar a exceção e devolver 200 com uma mensagem de erro no corpo. Quem consome acha que deu certo, e o monitoramento também.',
      pratica: 'Escreva um middleware que mede o tempo de cada requisição e registra as que passam de 500 ms. Coloque no começo e depois no fim da fila, e compare.',
      entrevista: 'Qual a diferença entre middleware e filtro?',
      fontes: [
        docs('aspnet/core/fundamentals/middleware/', 'Middleware do ASP.NET Core'),
        docs('aspnet/core/fundamentals/error-handling-api', 'Tratamento de erros em APIs'),
        video('dpxCGDEuWG0', 'O que são Middlewares?', 'Milton Sampaio - Programação'),
        video('aIsmGo-9dQw', 'Tratamento global de exceções em uma API com .NET 10', 'Programador Tocantinense'),
      ],
      quiz: [
        { p: 'Um middleware não chama o próximo. O que acontece?', o: ['A requisição para nele e a resposta volta', 'O próximo roda mesmo assim', 'A aplicação reinicia', 'O ASP.NET repete a requisição'], c: 0, e: 'É assim que um middleware bloqueia uma requisição, por exemplo por falta de permissão.' },
        { p: 'Por que UseExceptionHandler vai no começo do pipeline?', o: ['Porque é o mais rápido', 'Para capturar erros de tudo que vem depois', 'Porque a ordem é alfabética', 'Para rodar só em produção'], c: 1, e: 'Um middleware só enxerga as exceções das etapas que vêm depois dele.' },
        { p: 'O que o usuário deve ver quando ocorre um erro inesperado em produção?', o: ['O stack trace completo', 'A string de conexão usada', 'Uma mensagem genérica e um código de rastreio', 'Uma página em branco'], c: 2, e: 'O detalhe fica no log. O código permite achar aquele erro específico.' },
        { p: 'Qual ordem está certa?', o: ['UseAuthorization, UseAuthentication', 'MapControllers, UseAuthentication', 'UseAuthorization, UseRouting', 'UseAuthentication, UseAuthorization'], c: 3, e: 'Primeiro descobrir quem é, depois decidir o que essa pessoa pode fazer.' },
      ],
    },
    {
      id: 'auth', nome: 'Login e permissões',
      resumo: 'Um erro aqui expõe dados de pessoas. O mais comum não é no login, e sim esquecer de checar de quem é o registro.',
      secoes: [
        { titulo: 'Quem é e o que pode', texto: ['Autenticação descobre quem é a pessoa. Autorização decide o que ela pode fazer. São etapas diferentes: um erro 401 quer dizer "não sei quem você é", e um 403 quer dizer "sei quem é, e você não pode".'] },
        { titulo: 'O registro é dela?', texto: ['[Authorize] garante só que há alguém logado. Se a rota é /pedidos/42, trocar por 43 na barra de endereço não pode mostrar o pedido de outra pessoa. A consulta precisa levar o dono em conta.'],
          codigo: `var usuarioId = User.FindFirstValue(ClaimTypes.NameIdentifier);

var pedido = await db.Pedidos
    .SingleOrDefaultAsync(p => p.Id == id && p.UsuarioId == usuarioId);

return pedido is null ? NotFound() : Ok(pedido);` },
        { titulo: 'Cookie ou JWT', texto: ['Para um site em que o próprio servidor monta as páginas, cookie é mais simples e pode ser protegido do JavaScript. JWT aparece mais em APIs usadas por aplicativos ou outros sistemas. O conteúdo de um JWT é legível por qualquer um: ele é assinado, não criptografado.'] },
      ],
      armadilha: 'Esconder o botão "Excluir" na tela e não proteger o endpoint. Quem conhece a URL chama direto.',
      pratica: 'Crie dois usuários e tente abrir o registro de um estando logado com o outro, trocando o id na URL. Bloqueie e escreva um teste para isso.',
      entrevista: 'O usuário está logado. Por que isso não basta para ele ver o registro 42?',
      fontes: [
        docs('aspnet/core/security/authentication/', 'Visão geral da autenticação'),
        docs('aspnet/core/security/authorization/introduction', 'Introdução à autorização'),
        docs('aspnet/core/security/authorization/resource-based', 'Autorização baseada em recurso'),
        video('ccVmPgxNE6c', 'Implementando JWT de forma fácil e customizada no ASP.NET Core Web API', 'Canal dotNET'),
        video('WwlzN-z7V3A', 'ASP.NET Core + JWT: segurança em APIs e consumo de tokens em .NET 8', 'Canal dotNET'),
      ],
      quiz: [
        { p: 'O usuário está logado, mas não tem permissão para a ação. Qual código devolver?', o: ['401', '403', '500', '302'], c: 1, e: '401 é para quem não se identificou. 403 é para quem se identificou e não pode.' },
        { p: 'O que há de errado em guardar o salário do usuário dentro de um JWT?', o: ['O token não aceita números', 'O token expira', 'Qualquer um com o token consegue ler', 'O servidor não consegue assinar'], c: 2, e: 'O JWT é assinado para não ser alterado, mas o conteúdo pode ser lido.' },
        { p: 'Como guardar senhas?', o: ['Com hash lento e sal, como o do ASP.NET Core Identity', 'Criptografadas com uma chave no código', 'Em MD5', 'Em Base64'], c: 0, e: 'Hash próprio para senha é lento de propósito e não volta ao original. MD5 é rápido demais e Base64 nem é proteção.' },
        { p: 'Trocar o id na URL mostra o registro de outra pessoa. Que falha é essa?', o: ['Injeção de SQL', 'XSS', 'Deadlock', 'Falta de autorização por recurso'], c: 3, e: 'O sistema checou o login, mas não checou o dono do registro.' },
      ],
    },
    {
      id: 'api', nome: 'Contratos de API',
      resumo: 'Quem usa sua API depende das suas escolhas. Um contrato claro evita quebrar o sistema dos outros.',
      secoes: [
        { titulo: 'Verbo e código dizem muito', texto: [
          'GET lê e não altera nada. POST cria. PUT substitui e pode ser repetido sem efeito extra. DELETE remove.',
          '201 para criado, 204 para sucesso sem corpo, 400 para pedido inválido, 404 para inexistente, 409 para conflito. Quem consome decide o que fazer pelo código, sem precisar ler o texto.' ] },
        { titulo: 'DTO separado da entidade', texto: ['Devolver a entidade do EF expõe colunas internas e amarra a API à tabela: renomear uma coluna quebra o aplicativo de alguém. Na entrada é pior: a pessoa pode mandar campos que não deveria, como EhAdmin.'],
          codigo: `public record NovaLista([Required, StringLength(80)] string Nome, DateOnly Mes);
public record ListaResposta(int Id, string Nome, int TotalDeItens);

app.MapPost("/listas", async (NovaLista dados, AppDbContext db) =>
{
    var lista = new Lista(dados.Nome, dados.Mes);
    db.Add(lista);
    await db.SaveChangesAsync();
    return Results.Created($"/listas/{lista.Id}",
        new ListaResposta(lista.Id, lista.Nome, 0));
});` },
        { titulo: 'Pagine desde o começo', texto: ['Uma lista sem limite funciona com 50 registros e derruba a tela com 50 mil. Aceite página e tamanho, com um máximo definido por você.'] },
      ],
      armadilha: 'Mudar o nome de um campo que já está em uso. Adicionar campo é seguro. Renomear ou remover pede uma nova versão.',
      pratica: 'Crie a API de listas com paginação, validação e respostas 400, 404 e 409. Documente com OpenAPI e peça para alguém usar sem a sua ajuda.',
      entrevista: 'Por que não devolver a entidade do EF direto no endpoint?',
      fontes: [
        docs('aspnet/core/tutorials/first-web-api', 'Tutorial: criar uma API Web'),
        docs('aspnet/core/web-api/', 'Criar APIs Web com ASP.NET Core'),
        artigo('https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Status', 'Códigos de status de respostas HTTP', 'MDN Web Docs'),
        video('AY3cgq94f9U', 'API do zero com .NET 6, Clean Arch, SOLID e Clean Code, parte 1', 'Everton Oliveira'),
      ],
      quiz: [
        { p: 'Qual código devolver quando o POST cria um registro?', o: ['200', '204', '201', '302'], c: 2, e: '201 Created, de preferência com o endereço do novo recurso no cabeçalho Location.' },
        { p: 'O cliente tenta criar um cadastro com um CPF que já existe. Qual código descreve melhor?', o: ['409', '404', '500', '401'], c: 0, e: '409 Conflict indica que o pedido é válido, mas bate com o estado atual.' },
        { p: 'Qual mudança pode ser feita sem criar uma nova versão da API?', o: ['Renomear um campo', 'Remover um campo', 'Trocar número por texto', 'Adicionar um campo opcional'], c: 3, e: 'Quem já consome ignora o campo novo. As outras quebram quem depende do formato atual.' },
        { p: 'Receber a entidade inteira no corpo do PUT traz qual risco?', o: ['A requisição fica assíncrona', 'A pessoa alterar campos que não deveria', 'O EF Core não conseguir salvar', 'O JSON ficar em maiúsculas'], c: 1, e: 'Um DTO de entrada lista só o que pode ser alterado.' },
      ],
    },
  ],
};

export const testes: Area = {
  id: 'testes', nome: 'Testes e depuração', cor: 'amarelo',
  temas: [
    {
      id: 'unit', nome: 'Testes unitários',
      resumo: 'Dão coragem para mudar código sem medo de quebrar o que já funcionava.',
      secoes: [
        { titulo: 'Preparar, agir, conferir', texto: ['Um bom teste cabe na tela e tem três partes: monta o cenário, executa uma ação e confere o resultado. O nome conta a regra, não o método.'],
          codigo: `public class CalculoDeTurnoTests
{
    [Theory]
    [InlineData("08:00", "17:30", 570)]
    [InlineData("22:00", "06:00", 480)] // vira a noite
    [InlineData("12:00", "12:00", 0)]
    public void Calcula_a_duracao_em_minutos(string entrada, string saida, int esperado)
    {
        var minutos = new CalculoDeTurno().Minutos(entrada, saida);

        Assert.Equal(esperado, minutos);
    }
}` },
        { titulo: 'O que vale testar', texto: ['Teste regra de negócio e os limites: zero, vazio, último dia do mês, virada da meia-noite, feriado. Teste o comportamento visível. Se o teste quebra quando você só reorganiza o código, ele está preso ao detalhe interno.', 'Mock serve para o que está fora do seu controle: relógio, e-mail, pagamento. Se você precisa de cinco mocks para testar uma classe, o problema está no desenho dela.'] },
      ],
      armadilha: 'Um teste que nunca falhou. Quebre o código de propósito uma vez para confirmar que ele percebe.',
      pratica: 'Escreva testes para o cálculo de horas do seu sistema, incluindo virada de meia-noite, feriado e zero horas. Conte quantos bugs apareceram.',
      entrevista: 'Um teste que nunca falhou é bom ou ruim?',
      fontes: [
        docs('dotnet/core/testing/unit-testing-csharp-with-xunit', 'Teste de unidade com C# e xUnit'),
        docs('dotnet/core/testing/unit-testing-best-practices', 'Melhores práticas de testes de unidade'),
        video('xE0qtaUBxYM', 'Testes unitários com Mock usando xUnit no C#', 'AguiarDev'),
        video('G3xtRR2VERE', 'Testes em .NET Core com xUnit e Fluent Assertions', 'Canal dotNET'),
        livro('https://www.manning.com/books/unit-testing', 'Unit Testing Principles, Practices, and Patterns', 'Vladimir Khorikov', 'en'),
      ],
      quiz: [
        { p: 'Seu método usa DateTime.Now e o teste falha à noite. Qual a melhor saída?', o: ['Rodar os testes só de manhã', 'Receber o horário por um relógio injetado', 'Ignorar esse teste', 'Aumentar a tolerância para 12 horas'], c: 1, e: 'Com o relógio injetado, como TimeProvider, o teste escolhe que horas são.' },
        { p: 'Qual nome de teste ajuda mais quem for ler a falha?', o: ['Test1', 'CalcularTeste', 'TestarMetodoCalcular', 'Turno_que_vira_a_noite_soma_o_dia_seguinte'], c: 3, e: 'O nome conta a regra que quebrou, sem precisar abrir o teste.' },
        { p: 'No xUnit, qual atributo roda o mesmo teste com vários dados?', o: ['[Theory]', '[Fact]', '[Skip]', '[Collection]'], c: 0, e: '[Theory] com [InlineData]. [Fact] é para um caso só.' },
        { p: 'Você reorganizou o código sem mudar o comportamento e 12 testes quebraram. O que isso indica?', o: ['Que faltam testes', 'Que o xUnit está desatualizado', 'Que os testes dependem de detalhes internos', 'Que o código novo está errado'], c: 2, e: 'Testes bons conferem o resultado, não o caminho até ele.' },
      ],
    },
    {
      id: 'integ', nome: 'Testes de integração',
      resumo: 'Mostram que as peças funcionam juntas: rota, validação, serviço e banco de verdade.',
      secoes: [
        { titulo: 'A aplicação inteira na memória', texto: ['WebApplicationFactory sobe sua aplicação dentro do teste, sem abrir porta. Você faz uma chamada HTTP e confere a resposta e o que foi gravado.'],
          codigo: `public class ListasTests(WebApplicationFactory<Program> app)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Envio_repetido_nao_cria_outra_lista()
    {
        var http = app.CreateClient();
        var corpo = new { chave = "abc", nome = "Outubro" };

        await Task.WhenAll(http.PostAsJsonAsync("/listas", corpo),
                           http.PostAsJsonAsync("/listas", corpo));

        var listas = await http.GetFromJsonAsync<List<Lista>>("/listas");
        Assert.Single(listas!);
    }
}` },
        { titulo: 'Use o banco de verdade', texto: ['O provedor em memória do EF não é um banco relacional: não respeita índice único nem transação. O teste passa e a produção quebra. Prefira um SQL Server de teste, local ou em contêiner com Testcontainers.', 'Cada teste precisa começar com dados conhecidos. Limpe as tabelas entre um e outro, ou use dados que não se cruzem.'] },
      ],
      armadilha: 'Um teste depender do que outro gravou. Funciona em ordem e quebra quando rodam em paralelo.',
      pratica: 'Teste o endpoint de salvar contra um SQL Server de teste, do HTTP até a linha gravada. Inclua o envio repetido.',
      entrevista: 'O que um teste de integração pega que o unitário não pega?',
      fontes: [
        docs('aspnet/core/test/integration-tests', 'Testes de integração no ASP.NET Core'),
        video('nWjZqP9ybcE', 'Iniciando testes de integração (WEB APIs) com xUnit e TestServer', 'ZDZCode'),
        video('ojCzZNg0zD8', "Let's Integration Test .NET Web API w/ WebApplicationFactory!", "Alex's Dev Den", 'en'),
        artigo('https://martinfowler.com/articles/practical-test-pyramid.html', 'The Practical Test Pyramid', 'Ham Vocke, no site de Martin Fowler', 'en'),
        artigo('https://www.milanjovanovic.tech/blog/testcontainers-best-practices-dotnet-integration-testing', 'Testcontainers Best Practices for .NET', 'Milan Jovanović', 'en'),
      ],
      quiz: [
        { p: 'Por que o provedor em memória do EF pode enganar?', o: ['É lento demais', 'Só funciona no Linux', 'Não aplica regras do banco, como índice único', 'Apaga os dados reais'], c: 2, e: 'Ele não é relacional, então erros que o SQL Server daria não aparecem.' },
        { p: 'Qual problema só um teste de integração costuma mostrar?', o: ['Uma rota configurada errado', 'Uma soma errada em uma função', 'Um nome de variável ruim', 'Um método longo demais'], c: 0, e: 'Rota, validação, injeção e SQL só aparecem quando as peças rodam juntas.' },
        { p: 'Os testes passam sozinhos e falham juntos. Qual a causa mais provável?', o: ['Falta de memória', 'Eles dividem os mesmos dados', 'O xUnit roda ao contrário', 'O banco não aceita testes'], c: 1, e: 'Um teste está mexendo nos dados do outro. Isole ou limpe entre eles.' },
        { p: 'Por que não testar tudo só com integração?', o: ['Não dá para testar regra de negócio', 'O ASP.NET limita a 100 testes', 'Eles não rodam no CI', 'São mais lentos e apontam a causa com menos precisão'], c: 3, e: 'O comum é ter muitos unitários rápidos e alguns de integração para os caminhos importantes.' },
      ],
    },
    {
      id: 'debug', nome: 'Depuração',
      resumo: 'Investigar com método é o que separa quem resolve de quem vai tentando até funcionar.',
      secoes: [
        { titulo: 'O método', texto: [
          'Primeiro, reproduza: sem repetir o erro, você não sabe se corrigiu. Segundo, leia a mensagem inteira e o stack trace, de cima para baixo, até a primeira linha do seu código.',
          'Terceiro, escreva uma hipótese que possa ser provada errada, e teste uma por vez. Quarto, ache a causa, não só o sintoma: se um valor veio nulo, por que veio nulo?' ] },
        { titulo: 'O Visual Studio além do F10', texto: [
          'Breakpoint condicional: clique com o botão direito no ponto vermelho e escreva a condição, como id == 4021. Ele só para quando for verdade.',
          'Call Stack mostra quem chamou quem, e o Watch acompanha uma expressão. Exception Settings faz parar no momento em que a exceção nasce, antes do catch esconder.' ] },
        { titulo: 'Quando só acontece em produção', texto: ['Ali não há breakpoint. Você depende do log. Se não dá para entender o erro pelo que foi registrado, a primeira correção é melhorar o log.'] },
      ],
      armadilha: 'Mudar três coisas de uma vez. Se funcionar, você não sabe qual foi, e as outras duas ficam lá.',
      pratica: 'Pegue um bug antigo e escreva: sintoma, hipóteses, como testou cada uma, causa e correção. Guarde: é uma ótima história para entrevista.',
      entrevista: 'Conte o bug mais difícil que você resolveu e como chegou à causa.',
      fontes: [
        docs('visualstudio/debugger/using-breakpoints', 'Usar breakpoints no Visual Studio'),
        docs('visualstudio/debugger/debugger-feature-tour', 'Primeiro contato com o depurador'),
        video('WvZdZVvNbOI', 'Debugging code in Visual Studio with C#', 'Programming w/ Professor Sluiter', 'en'),
        video('n5Pqn_wofmY', 'Master Advanced Breakpoints in Visual Studio', 'Microsoft Visual Studio', 'en'),
      ],
      quiz: [
        { p: 'O erro só acontece com o pedido 4021, no meio de um laço de 10 mil. O que usar?', o: ['F10 até chegar lá', 'Breakpoint condicional', 'Um Console.WriteLine por linha', 'Reiniciar o Visual Studio'], c: 1, e: 'Com a condição id == 4021, o depurador só para na volta que interessa.' },
        { p: 'Qual é o primeiro passo diante de um bug?', o: ['Alterar o trecho suspeito', 'Perguntar à IA', 'Atualizar os pacotes', 'Conseguir reproduzir'], c: 3, e: 'Sem reproduzir, você não tem como saber se a correção funcionou.' },
        { p: 'Onde ver qual método chamou o atual?', o: ['Call Stack', 'Locals', 'Output', 'Solution Explorer'], c: 0, e: 'A pilha de chamadas mostra o caminho até a linha em que você parou.' },
        { p: 'Um catch vazio dificulta a depuração porque:', o: ['Deixa o código lento', 'Impede breakpoints', 'Faz o erro sumir sem deixar rastro', 'Repete a exceção'], c: 2, e: 'O programa segue com um estado errado e o problema aparece longe da origem.' },
      ],
    },
    {
      id: 'refat', nome: 'Refatoração',
      resumo: 'Quase todo trabalho de pleno é em código que já existe. Melhorar sem quebrar é uma técnica.',
      secoes: [
        { titulo: 'Mudar a forma, não o resultado', texto: ['Refatorar é reorganizar sem alterar o comportamento. Se muda o resultado, é outra tarefa, e vai em outro commit. Quem revisa agradece.'] },
        { titulo: 'O ritmo', texto: [
          'Cubra com testes o comportamento atual, mesmo que ele seja estranho. Dê um passo pequeno: extraia um método, renomeie, inverta um if. Rode os testes. Faça commit. Repita.',
          'Se algo quebrar, você volta um passo de dois minutos, não uma tarde.' ],
          codigo: `// Antes: três níveis para achar a regra
if (funcionario != null) {
    if (funcionario.Ativo) {
        if (horas > 0) { Lancar(funcionario, horas); }
    }
}

// Depois: as exceções saem na frente
if (funcionario is null || !funcionario.Ativo) return;
if (horas <= 0) return;
Lancar(funcionario, horas);` },
        { titulo: 'Sinais de que vale a pena', texto: ['Método que não cabe na tela, o mesmo trecho em três lugares, nome que precisa de comentário, classe que muda por qualquer motivo. Comece pelo código em que você mais mexe, não pelo mais feio.'] },
      ],
      armadilha: 'Refatorar o que ninguém toca há dois anos e funciona. O risco é real e o ganho não aparece.',
      pratica: 'Escolha o maior método do seu projeto, cubra com testes e divida em partes sem mudar o comportamento. Um commit por passo.',
      entrevista: 'Como você refatora um código sem testes?',
      fontes: [
        artigo('https://refactoring.guru/pt-br/refactoring', 'Refatoração', 'Refactoring.Guru'),
        docs('visualstudio/ide/refactoring-in-visual-studio', 'Refatorar código no Visual Studio'),
        livro('https://martinfowler.com/books/refactoring.html', 'Refactoring', 'Martin Fowler', 'en'),
      ],
      quiz: [
        { p: 'O que define uma refatoração?', o: ['Deixar o código mais rápido', 'Reorganizar sem mudar o comportamento', 'Reescrever do zero', 'Corrigir bugs antigos'], c: 1, e: 'Se o resultado muda, é correção ou funcionalidade nova, e merece outro commit.' },
        { p: 'Você vai mexer em um método importante sem testes. O que faz primeiro?', o: ['Escreve testes que registram o que ele faz hoje', 'Reescreve tudo de uma vez', 'Pede para outra pessoa', 'Renomeia as variáveis em produção'], c: 0, e: 'Esses testes avisam se algum passo mudar o comportamento sem querer.' },
        { p: 'Qual código vale mais a pena refatorar?', o: ['O mais antigo', 'O que ninguém altera', 'O que tem mais linhas', 'O que você muda toda semana'], c: 3, e: 'O ganho aparece onde o time mexe com frequência.' },
        { p: 'Por que fazer um commit por passo?', o: ['Para ter mais commits no perfil', 'Porque o Git exige', 'Para voltar um passo pequeno se algo quebrar', 'Para evitar code review'], c: 2, e: 'Voltar dois minutos é barato. Voltar uma tarde, não.' },
      ],
    },
  ],
};
