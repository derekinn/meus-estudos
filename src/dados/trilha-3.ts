import type { Area } from './tipos.ts';
import { artigo, docs, livro, video } from './fontes.ts';

export const design: Area = {
  id: 'design', nome: 'Design de código', cor: 'laranja',
  temas: [
    {
      id: 'solid', nome: 'SOLID na prática',
      resumo: 'Cinco ideias que ajudam a explicar por que um código é difícil de mudar.',
      secoes: [
        { titulo: 'As duas que mais aparecem', texto: [
          'Responsabilidade única: uma classe deve ter um só motivo para mudar. Se a regra de cálculo e o formato do e-mail estão na mesma classe, duas pessoas vão mexer nela por razões diferentes.',
          'Inversão de dependência: a regra de negócio não deve conhecer o detalhe. Ela pede um INotificador, e não um SmtpClient.' ],
          codigo: `// Muda se o cálculo mudar, se o banco mudar e se o e-mail mudar
public class Fechamento
{
    public void Fechar()
    {
        /* calcula, grava com SqlConnection, envia com SmtpClient */
    }
}

// Cada parte muda por um motivo só
public class Fechamento(ICalculadora calculo, IListas listas, INotificador aviso) { }` },
        { titulo: 'As outras três', texto: [
          'Aberto e fechado: dá para acrescentar um caso novo sem editar o que já funciona. Substituição de Liskov: uma classe filha não pode surpreender quem espera a mãe. Segregação de interfaces: várias interfaces pequenas em vez de uma com 20 métodos.' ] },
        { titulo: 'O exagero', texto: ['Uma interface com uma única implementação, que nunca vai ter outra e que ninguém troca no teste, é só mais um arquivo para abrir. Aplique quando houver um motivo.'] },
      ],
      armadilha: 'Seguir a regra sem o problema. Código simples e direto ganha de cinco camadas "por garantia".',
      pratica: 'Ache uma classe com três responsabilidades no seu projeto, separe e escreva em duas linhas o que ficou mais fácil de mudar.',
      entrevista: 'Dê um exemplo em que seguir SOLID à risca atrapalhou.',
      fontes: [
        docs('dotnet/architecture/modern-web-apps-azure/architectural-principles', 'Princípios de arquitetura'),
        video('eaCAykuD13o', 'SOLID Open/Closed Principle + Design Patterns Strategy e Template Method', 'Rodrigo Branas'),
        artigo('https://martinfowler.com/articles/injection.html', 'Inversion of Control Containers and the Dependency Injection pattern', 'Martin Fowler', 'en'),
      ],
      quiz: [
        { p: 'Uma classe calcula o total, grava no banco e envia e-mail. Qual princípio ela fere?', o: ['Substituição de Liskov', 'Segregação de interfaces', 'Responsabilidade única', 'Nenhum'], c: 2, e: 'Há três motivos diferentes para alterar a mesma classe.' },
        { p: 'Quadrado herda de Retangulo e muda a altura ao mudar a largura. Qual princípio quebra?', o: ['Substituição de Liskov', 'Aberto e fechado', 'Inversão de dependência', 'Responsabilidade única'], c: 0, e: 'Quem usa um Retangulo não espera esse efeito, então o filho não substitui o pai.' },
        { p: 'Cada desconto novo exige editar um switch em quatro arquivos. O que ajudaria?', o: ['Aumentar o switch', 'Tornar a classe static', 'Usar mais herança', 'Uma classe por desconto, com a mesma interface'], c: 3, e: 'Um desconto novo vira uma classe nova, sem mexer nas outras.' },
        { p: 'Quando uma interface provavelmente é desnecessária?', o: ['Quando há duas implementações', 'Quando há uma só e ninguém a troca, nem em teste', 'Quando o teste usa uma versão falsa', 'Quando outro time implementa'], c: 1, e: 'Sem troca real, ela só acrescenta um arquivo no caminho.' },
      ],
    },
    {
      id: 'camadas', nome: 'Camadas',
      resumo: 'Definem onde cada regra mora e quem pode conhecer quem.',
      secoes: [
        { titulo: 'Uma divisão que funciona', texto: [
          'Apresentação recebe a requisição e devolve a resposta. Aplicação coordena o caso de uso. Domínio guarda as regras. Infraestrutura fala com banco, e-mail e outros sistemas.',
          'A seta de dependência aponta para dentro: a infraestrutura conhece o domínio, e o domínio não conhece ninguém. Por isso dá para testar uma regra sem subir banco nem site.' ] },
        { titulo: 'O controller magro', texto: ['Se a regra está no controller, você não consegue reutilizar em uma importação ou em um job, nem testar sem HTTP.'],
          codigo: `// Regra dentro da entidade, onde não dá para esquecer
public class Lista
{
    private readonly List<Item> _itens = [];
    public bool Fechada { get; private set; }

    public void Adicionar(Item item)
    {
        if (Fechada) throw new RegraException("A lista já foi fechada.");
        _itens.Add(item);
    }
}` },
        { titulo: 'Quantas camadas', texto: ['Uma camada que só repassa a chamada não protege nada. Comece com menos e separe quando sentir a dor. Um sistema pequeno pode ser organizado por funcionalidade, com tudo de "Listas" na mesma pasta.'] },
      ],
      armadilha: 'Fazer o domínio depender do EF Core, com atributos de tabela e DbContext dentro da regra. Trocar ou testar fica difícil.',
      pratica: 'Desenhe as dependências do seu projeto. Mova uma regra que está no controller para o lugar certo e escreva um teste dela sem HTTP.',
      entrevista: 'Onde você colocaria o cálculo de hora extra, e por quê?',
      fontes: [
        docs('dotnet/architecture/modern-web-apps-azure/common-web-application-architectures', 'Arquiteturas comuns de aplicativos Web'),
        video('PjBJznRvJqc', '.NET - Implementando a Clean Architecture - I', 'Jose Carlos Macoratti'),
        artigo('https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html', 'The Clean Architecture', 'Robert C. Martin', 'en'),
      ],
      quiz: [
        { p: 'Na arquitetura em camadas voltada ao domínio, quem pode conhecer quem?', o: ['O domínio conhece o banco', 'Todos conhecem todos', 'O domínio conhece o controller', 'A infraestrutura conhece o domínio'], c: 3, e: 'As dependências apontam para dentro. O domínio não sabe que existe banco ou site.' },
        { p: 'Por que evitar regra de negócio no controller?', o: ['O controller é mais lento', 'Ela não pode ser reutilizada fora do HTTP', 'O C# não permite', 'O log não funciona ali'], c: 1, e: 'Uma importação ou um job precisaria copiar a regra, e as cópias ficam diferentes.' },
        { p: 'Uma camada de serviço em que todo método só chama o repositório. O que isso sugere?', o: ['Que ela talvez não precise existir', 'Que faltam interfaces', 'Que o banco está errado', 'Que é preciso mais uma camada'], c: 0, e: 'Sem regra nem coordenação, ela só acrescenta arquivos no caminho.' },
        { p: 'Qual a vantagem de proteger a regra dentro da entidade?', o: ['A tabela ocupa menos espaço', 'O JSON fica menor', 'Ninguém altera o objeto sem passar pela regra', 'Dispensa testes'], c: 2, e: 'Com setters privados, o único caminho é o método que confere a regra.' },
      ],
    },
    {
      id: 'padroes', nome: 'Padrões úteis',
      resumo: 'Dão nome a soluções que se repetem. O problema vem antes do padrão.',
      secoes: [
        { titulo: 'Strategy', texto: ['Quando a mesma operação tem várias formas de cálculo e a escolha depende dos dados. Cada forma vira uma classe com a mesma interface.'],
          codigo: `public interface IRegraDeHora
{
    bool Atende(Funcionario f);
    decimal Calcular(decimal horas, decimal valorHora);
}

public class CalculoDeHora(IEnumerable<IRegraDeHora> regras)
{
    public decimal Total(Funcionario f, decimal horas) =>
        regras.First(r => r.Atende(f)).Calcular(horas, f.ValorHora);
}` },
        { titulo: 'Decorator', texto: ['Acrescenta comportamento em volta de algo que já existe, sem alterar. Um repositório com cache que envolve o repositório real é um Decorator. O middleware do ASP.NET Core segue ideia parecida.'] },
        { titulo: 'Options', texto: ['Em vez de ler Configuration["Email:Porta"] espalhado, crie uma classe e deixe o .NET preencher. Você ganha tipo, validação e um lugar só.'],
          codigo: `builder.Services.AddOptions<EmailOptions>()
    .BindConfiguration("Email")
    .ValidateDataAnnotations()
    .ValidateOnStart(); // falha ao iniciar, não no primeiro envio` },
      ],
      armadilha: 'Procurar um lugar para encaixar o padrão que você acabou de aprender. Dois casos em um if não precisam de Strategy.',
      pratica: 'Troque um switch de regras por Strategy. Depois escreva se valeu a pena e o que piorou.',
      entrevista: 'Que padrão você usou de verdade e que problema ele resolveu?',
      fontes: [
        artigo('https://refactoring.guru/pt-br/design-patterns/strategy', 'Strategy', 'Refactoring.Guru'),
        artigo('https://refactoring.guru/pt-br/design-patterns/decorator', 'Decorator', 'Refactoring.Guru'),
        docs('dotnet/core/extensions/options', 'Padrão de opções no .NET'),
        video('eaCAykuD13o', 'SOLID Open/Closed Principle + Design Patterns Strategy e Template Method', 'Rodrigo Branas'),
      ],
      quiz: [
        { p: 'Você quer adicionar cache a um repositório sem alterar a classe dele. Qual padrão?', o: ['Singleton', 'Decorator', 'Strategy', 'Factory'], c: 1, e: 'O Decorator implementa a mesma interface, consulta o cache e repassa ao original quando precisa.' },
        { p: 'O cálculo de frete muda conforme a transportadora. Qual padrão combina?', o: ['Strategy', 'Observer', 'Decorator', 'Repository'], c: 0, e: 'Cada transportadora vira uma implementação da mesma operação.' },
        { p: 'Para que serve ValidateOnStart?', o: ['Validar o login', 'Rodar os testes ao iniciar', 'Falhar ao iniciar se a configuração estiver errada', 'Acelerar a inicialização'], c: 2, e: 'É melhor descobrir a configuração errada no deploy do que no primeiro envio.' },
        { p: 'Há só dois tipos de cliente e a regra não muda há anos. O que fazer?', o: ['Aplicar Strategy', 'Criar uma Abstract Factory', 'Separar em microsserviços', 'Manter um if claro'], c: 3, e: 'O padrão custa arquivos e leitura. Sem variação real, ele não se paga.' },
      ],
    },
    {
      id: 'decisao', nome: 'Decisões técnicas',
      resumo: 'Comparar opções e assumir o custo da escolha é o que mais pesa na conversa entre pleno e sênior.',
      secoes: [
        { titulo: 'Toda escolha perde algo', texto: ['Cache deixa rápido e pode mostrar dado velho. Microsserviço dá independência e traz rede, versão e monitoramento. Se você não consegue dizer o que perdeu, provavelmente não comparou.'] },
        { titulo: 'Meia página basta', texto: ['Registre decisões importantes em um arquivo curto, dentro do repositório. Daqui a seis meses, ninguém lembra do motivo. Esse formato é conhecido como ADR.'],
          codigo: `# 004 - Impedir listas duplicadas

Contexto: cliques duplos criam listas repetidas, umas 3 por semana.

Opções
1. Desabilitar o botão: simples, mas não cobre reenvio da rede.
2. Consultar antes de gravar: falha com envios simultâneos.
3. Chave de envio com índice único: cobre os dois casos.

Decisão: opção 3.
Consequência: o formulário precisa gerar e guardar uma chave.`, linguagem: 'shell' },
        { titulo: 'Decida no tamanho do risco', texto: ['Se dá para voltar atrás em uma hora, escolha e siga. Se é difícil de desfazer, como estrutura de banco ou contrato de API, vale gastar um dia comparando.'] },
      ],
      armadilha: 'Escolher pela novidade. "Todo mundo está usando" não é um motivo do seu projeto.',
      pratica: 'Escreva meia página sobre uma decisão do seu projeto atual: contexto, opções, escolha e consequência. Peça para um colega discordar.',
      entrevista: 'Conte uma decisão técnica sua que você faria diferente hoje.',
      fontes: [
        artigo('https://adr.github.io/', 'Architectural Decision Records', 'Comunidade ADR', 'en'),
        artigo('https://martinfowler.com/bliki/MonolithFirst.html', 'Monolith First', 'Martin Fowler', 'en'),
        docs('azure/architecture/patterns/', 'Padrões de design na nuvem'),
      ],
      quiz: [
        { p: 'O que não pode faltar no registro de uma decisão?', o: ['O nome do framework', 'O diagrama UML', 'As consequências da escolha', 'O número de linhas'], c: 2, e: 'Contexto, opções e consequências explicam o porquê, que é o que se perde com o tempo.' },
        { p: 'Qual destas decisões merece mais tempo de análise?', o: ['O nome de uma variável', 'O formato de uma API pública', 'A cor de um botão', 'A ordem dos usings'], c: 1, e: 'Outros sistemas vão depender dela, então desfazer custa caro.' },
        { p: 'Um time de 3 pessoas começa um produto novo. Qual ponto de partida costuma ser mais seguro?', o: ['Um monólito bem organizado', 'Dez microsserviços', 'Um serviço por tela', 'Um serviço por tabela'], c: 0, e: 'Os limites ainda não são conhecidos, e separar cedo demais costuma separar errado.' },
        { p: 'Um colega discorda da sua proposta. O que ajuda mais?', o: ['Citar seu tempo de casa', 'Implementar antes de decidir', 'Encerrar a conversa', 'Listar as opções e o custo de cada uma'], c: 3, e: 'Com o custo de cada opção na mesa, a conversa sai do gosto pessoal.' },
      ],
    },
  ],
};

export const entrega: Area = {
  id: 'entrega', nome: 'Entrega', cor: 'cinza',
  temas: [
    {
      id: 'git', nome: 'Git e pull request',
      resumo: 'É por aqui que o time enxerga o seu trabalho. Um bom pull request passa rápido.',
      secoes: [
        { titulo: 'Commits que contam a história', texto: ['Um commit, uma ideia. A mensagem diz o que muda e, se não for óbvio, por quê. "Ajustes" não ajuda ninguém a achar onde um bug entrou.'],
          codigo: `git switch -c corrige-lista-duplicada
git add -p                # escolhe trecho por trecho
git commit -m "Impede lista duplicada com chave de envio"
git fetch origin
git rebase origin/main    # coloca seus commits em cima da main atual
git push -u origin corrige-lista-duplicada`, linguagem: 'shell' },
        { titulo: 'Merge e rebase', texto: ['Merge junta duas linhas e preserva a história como aconteceu. Rebase reescreve seus commits em cima de outra base, e a história fica reta. Não faça rebase de um branch que outras pessoas já estão usando, porque ele troca os commits delas por outros.'] },
        { titulo: 'O pull request', texto: ['Descreva o problema, a solução e como testar. Pequeno é melhor: 200 linhas recebem revisão de verdade, 2 mil recebem "aprovado". Leia o seu próprio diff antes de pedir a opinião dos outros.'] },
      ],
      armadilha: 'Commitar senha ou string de conexão. Apagar no commit seguinte não resolve, porque ela continua no histórico. Troque a senha.',
      pratica: 'Abra um pull request no seu próprio repositório com problema, solução e como testar. Revise no dia seguinte como se fosse de outra pessoa.',
      entrevista: 'Qual a diferença entre merge e rebase, e quando evitar rebase?',
      fontes: [
        artigo('https://git-scm.com/book/pt-br/v2', 'Pro Git, em português', 'Scott Chacon e Ben Straub'),
        artigo('https://learngitbranching.js.org/?locale=pt_BR', 'Learn Git Branching (interativo)', 'Peter Cottle'),
        artigo('https://www.conventionalcommits.org/pt-br/v1.0.0/', 'Commits Convencionais', 'Conventional Commits'),
        video('8znk5eDbVGA', 'Git #2 - Trabalhando com Branch e diferenciando Merge, Squash e Rebase', 'Angelo Luz'),
        video('xM-bZSDGjzA', 'Como Fazer um Pull-Request no GitHub (E Como Aceitar)', 'SD Inovações'),
      ],
      quiz: [
        { p: 'Você commitou uma senha e já enviou. O que precisa ser feito?', o: ['Apagar no próximo commit', 'Trocar a senha', 'Renomear o arquivo', 'Tornar o commit privado'], c: 1, e: 'Ela já pode ter sido copiada e continua no histórico. Considere a senha perdida e gere outra.' },
        { p: 'Quando evitar o rebase?', o: ['Em um branch só seu', 'Antes de abrir o pull request', 'Em um branch que outras pessoas usam', 'Quando há poucos commits'], c: 2, e: 'Ele recria os commits, e quem já baixou os antigos fica com a história divergente.' },
        { p: 'O que git add -p permite?', o: ['Enviar direto para produção', 'Adicionar todos os arquivos', 'Criar um pull request', 'Escolher trechos para o commit'], c: 3, e: 'Ajuda a separar mudanças diferentes que estão no mesmo arquivo.' },
        { p: 'Qual mensagem de commit é mais útil?', o: ['Corrige soma de horas quando o turno vira a noite', 'Ajustes', 'Commit final agora vai', 'Alterações no arquivo Turno.cs'], c: 0, e: 'Diz o que mudou no comportamento. O arquivo alterado o Git já mostra.' },
      ],
    },
    {
      id: 'cicd', nome: 'Docker e CI/CD',
      resumo: 'Tiram o "na minha máquina funciona" da conversa.',
      secoes: [
        { titulo: 'Imagem e contêiner', texto: ['A imagem é o pacote pronto: sistema, runtime e sua aplicação. O contêiner é a imagem rodando. O build em etapas compila com o SDK, que é grande, e entrega só o resultado em uma imagem menor.'],
          codigo: `FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish MeuSite -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "MeuSite.dll"]`, linguagem: 'shell' },
        { titulo: 'O computador que confere', texto: ['Integração contínua é rodar build e testes em toda mudança, em uma máquina limpa. Se falhar, ninguém junta o código. Entrega contínua leva o que passou até o ambiente, sem passo manual para esquecer.'],
          codigo: `name: testes
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: 10.0.x }
      - run: dotnet test --configuration Release`, linguagem: 'shell' },
      ],
      armadilha: 'Guardar dados dentro do contêiner. Ele é descartável: ao recriar, some tudo. Banco e arquivos vão em volume ou em um serviço próprio.',
      pratica: 'Coloque a aplicação e o SQL Server em um docker compose e faça o GitHub Actions rodar os testes a cada push.',
      entrevista: 'O que precisa passar antes de um deploy?',
      fontes: [
        docs('dotnet/core/docker/build-container', 'Colocar um aplicativo .NET em contêiner'),
        docs('dotnet/devops/github-actions-overview', 'GitHub Actions e .NET'),
        video('gvfJaum01F0', 'Containers Docker com APIs ASP.NET Core | Guia Completo', 'Luis Felipe (LuisDev)'),
        video('jBRw_WepZGA', '210 - CI/CD com GitHub Actions + DOCKER', 'Otavio Lemos'),
      ],
      quiz: [
        { p: 'Por que usar build em etapas no Dockerfile?', o: ['Para rodar em paralelo', 'Para a imagem final não levar o SDK', 'Porque o .NET exige', 'Para guardar os testes na imagem'], c: 1, e: 'A imagem final fica menor e com menos coisa para manter e proteger.' },
        { p: 'O contêiner do banco foi recriado e os dados sumiram. O que faltou?', o: ['Mais memória', 'Um segundo contêiner', 'Uma porta aberta', 'Um volume'], c: 3, e: 'O volume guarda os dados fora do contêiner, que é descartável.' },
        { p: 'Qual o objetivo principal da integração contínua?', o: ['Descobrir cedo quando uma mudança quebra algo', 'Substituir o code review', 'Publicar toda sexta', 'Deixar o build local mais rápido'], c: 0, e: 'Cada mudança é compilada e testada em uma máquina limpa, logo após o envio.' },
        { p: 'Onde guardar a senha do banco usada no pipeline?', o: ['No arquivo YAML', 'No README', 'Nos secrets do repositório', 'Em um comentário do commit'], c: 2, e: 'Os secrets ficam criptografados e não aparecem no log nem no código.' },
      ],
    },
    {
      id: 'logs', nome: 'Logs e métricas',
      resumo: 'Sem eles, você descobre o problema pelo telefone do usuário.',
      secoes: [
        { titulo: 'Log que dá para pesquisar', texto: ['Log estruturado guarda os valores como campos, e não só como texto. Assim você busca "todos os erros da lista 42". Use os nomes entre chaves, e não a interpolação com $.'],
          codigo: `// Vira um texto só: não dá para filtrar por ListaId
_logger.LogInformation($"Lista {id} salva por {usuario}");

// Vira campos pesquisáveis
_logger.LogInformation("Lista {ListaId} salva por {UsuarioId}", id, usuario);

// A exceção vai no primeiro parâmetro, com o stack trace
_logger.LogError(ex, "Falha ao salvar a lista {ListaId}", id);` },
        { titulo: 'Níveis', texto: ['Information conta o que aconteceu no negócio. Warning é estranho, mas o sistema seguiu. Error falhou e alguém precisa ver. Se tudo é Error, ninguém olha mais.'] },
        { titulo: 'Seguir uma requisição', texto: ['Um id de correlação acompanha a requisição por todos os logs, inclusive entre sistemas. Quando o usuário informa o código do erro, você reconstrói a história inteira. OpenTelemetry é o padrão atual para isso, junto com métricas de tempo de resposta e taxa de erro.'] },
      ],
      armadilha: 'Registrar senha, token, CPF ou o corpo inteiro da requisição. O log costuma ser menos protegido que o banco.',
      pratica: 'Registre o fluxo de salvar lista de um jeito que dê para reconstruir um erro só pelos logs. Peça a alguém para tentar.',
      entrevista: 'O sistema ficou lento às 14h. O que você olha primeiro?',
      fontes: [
        docs('aspnet/core/fundamentals/logging/', 'Log no .NET e no ASP.NET Core'),
        docs('dotnet/core/extensions/logging/overview', 'Registro em log no C# e no .NET'),
        video('oFbDZUmArqc', 'O que é Serilog? A Biblioteca de Logs para ASP.NET 10 Explicada', 'Erudio'),
        video('MkXeYsVj1vM', 'Serilog in ASP.NET Core - ILogger, Sinks, Seq and Enrichers Explained', 'Mukesh Murugan', 'en'),
        artigo('https://serilog.net/', 'Serilog', 'Projeto Serilog', 'en'),
      ],
      quiz: [
        { p: 'Por que preferir "Lista {ListaId} salva" em vez de $"Lista {id} salva"?', o: ['É mais curto', 'O valor vira um campo pesquisável', 'O compilador exige', 'Aparece colorido'], c: 1, e: 'No log estruturado, dá para filtrar por ListaId sem procurar dentro do texto.' },
        { p: 'Uma API externa falhou, mas a segunda tentativa funcionou. Qual nível faz sentido?', o: ['Critical', 'Error', 'Trace', 'Warning'], c: 3, e: 'O sistema seguiu, mas vale notar: se virar rotina, há um problema.' },
        { p: 'O que não deve ir para o log?', o: ['O token de acesso do usuário', 'O id do pedido', 'O tempo de resposta', 'O nome do endpoint'], c: 0, e: 'Quem ler o log poderia se passar pelo usuário.' },
        { p: 'Para que serve um id de correlação?', o: ['Ordenar os registros', 'Contar usuários', 'Juntar os logs de uma mesma requisição', 'Criptografar o log'], c: 2, e: 'Com ele, você segue uma requisição por todas as etapas e sistemas.' },
      ],
    },
    {
      id: 'seg', nome: 'Segurança',
      resumo: 'Poucos cuidados evitam a maior parte dos problemas em sistemas internos.',
      secoes: [
        { titulo: 'Nunca monte SQL com texto', texto: ['Se você junta a entrada do usuário no comando, ela pode virar parte do comando. Com parâmetro, o banco recebe o comando pronto e trata o valor só como valor.'],
          codigo: `// nome = "'; DROP TABLE Listas; --"
var ruim = "SELECT * FROM Listas WHERE Nome = '" + nome + "'";

// Seguro: o valor vai separado do comando
var comando = new SqlCommand("SELECT * FROM Listas WHERE Nome = @nome", conexao);
comando.Parameters.AddWithValue("@nome", nome);

// O EF Core já parametriza, inclusive aqui
db.Listas.FromSql($"SELECT * FROM Listas WHERE Nome = {nome}");` },
        { titulo: 'XSS e CSRF', texto: ['XSS é quando um texto salvo por alguém roda como script na tela de outro. O Razor já protege, a menos que você use Html.Raw. CSRF é quando outro site faz o navegador logado enviar um formulário. O token antifalsificação do ASP.NET Core impede.'] },
        { titulo: 'Segredos e privilégio', texto: ['Senha não vai no appsettings.json do repositório. Em desenvolvimento, use User Secrets. Em produção, variáveis de ambiente ou um cofre. E o usuário de banco da aplicação não precisa poder apagar tabelas.'] },
      ],
      armadilha: 'Confiar na validação do navegador. Ela ajuda o usuário, mas quem ataca chama o servidor direto. Valide sempre no servidor.',
      pratica: 'Procure senhas e strings de conexão no histórico do seu Git. Troque as que achar e mova para User Secrets.',
      entrevista: 'Por que parâmetro protege contra injeção de SQL e concatenação não?',
      fontes: [
        docs('sql/relational-databases/security/sql-injection', 'Injeção de SQL'),
        docs('aspnet/core/security/app-secrets', 'Armazenar segredos em desenvolvimento'),
        docs('aspnet/core/security/anti-request-forgery', 'Prevenir ataques XSRF/CSRF'),
        artigo('https://cheatsheetseries.owasp.org/cheatsheets/DotNet_Security_Cheat_Sheet.html', '.NET Security Cheat Sheet', 'OWASP', 'en'),
        livro('https://owasp.org/www-project-top-ten/', 'OWASP Top Ten', 'OWASP', 'en'),
      ],
      quiz: [
        { p: 'Qual código está vulnerável a injeção de SQL?', o: ['db.Listas.Where(l => l.Nome == nome)', 'FromSql($"... WHERE Nome = {nome}")', 'FromSqlRaw("... WHERE Nome = \'" + nome + "\'")', 'Parameters.AddWithValue("@nome", nome)'], c: 2, e: 'FromSqlRaw com concatenação junta a entrada ao comando. Nos outros, o valor vira parâmetro.' },
        { p: 'Onde guardar a string de conexão durante o desenvolvimento?', o: ['User Secrets', 'appsettings.json no Git', 'Em uma constante', 'No nome do banco'], c: 0, e: 'User Secrets fica fora da pasta do projeto, então não vai para o repositório.' },
        { p: 'O que Html.Raw faz com um texto do usuário?', o: ['Remove as tags', 'Criptografa', 'Traduz para HTML5', 'Mostra sem proteção, e um script pode rodar'], c: 3, e: 'Ele desliga a codificação que o Razor faz por padrão. É um caminho direto para XSS.' },
        { p: 'O que significa menor privilégio?', o: ['Só o gerente acessa o banco', 'Cada conta tem só a permissão de que precisa', 'Senhas curtas', 'Todos usam o mesmo usuário'], c: 1, e: 'Se a conta da aplicação vazar, o estrago fica limitado ao que ela podia fazer.' },
      ],
    },
  ],
};
