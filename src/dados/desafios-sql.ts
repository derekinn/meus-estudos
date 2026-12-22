import type { DesafioSql } from './tipos.ts';

export const esquema = `CREATE TABLE Departamentos (
  Id   INTEGER PRIMARY KEY,
  Nome TEXT NOT NULL
);
CREATE TABLE Funcionarios (
  Id             INTEGER PRIMARY KEY,
  Nome           TEXT NOT NULL,
  Salario        INTEGER NOT NULL,
  DepartamentoId INTEGER NULL REFERENCES Departamentos(Id),
  GerenteId      INTEGER NULL REFERENCES Funcionarios(Id)
);
CREATE TABLE HorasExtras (
  Id            INTEGER PRIMARY KEY,
  FuncionarioId INTEGER NOT NULL REFERENCES Funcionarios(Id),
  Dia           TEXT NOT NULL,
  Horas         INTEGER NOT NULL
);`;

/** Os dados que aparecem na tela. */
export const dadosVisiveis = `
INSERT INTO Departamentos VALUES (1,'Gráfica'),(2,'TI'),(3,'RH'),(4,'Jurídico');
INSERT INTO Funcionarios VALUES
 (1,'Ana',9000,1,NULL),(2,'Bruno',5200,1,1),(3,'Carla',5200,1,1),(4,'Diego',8000,2,NULL),
 (5,'Elisa',8500,2,4),(6,'Fábio',4100,2,4),(7,'Gabi',4700,3,NULL),(8,'Ana',3900,NULL,7);
INSERT INTO HorasExtras VALUES
 (1,2,'2026-10-03',4),(2,2,'2026-10-10',6),(3,3,'2026-10-04',8),(4,5,'2026-10-05',3),
 (5,5,'2026-11-02',9),(6,6,'2026-11-07',5),(7,2,'2026-11-08',2),(8,3,'2026-11-09',12),(9,1,'2026-11-12',1);`;

/** Um segundo conjunto, para pegar resposta escrita só para os dados da tela. */
export const dadosOcultos = `
INSERT INTO Departamentos VALUES (1,'Compras'),(2,'Vendas'),(3,'Estoque');
INSERT INTO Funcionarios VALUES
 (1,'Hugo',7000,1,NULL),(2,'Iara',7000,1,1),(3,'João',7600,1,1),(4,'Kátia',3000,2,3),
 (5,'Léo',3000,2,3),(6,'Mara',2500,2,3),(7,'Nina',2400,2,3),(8,'Iara',9900,NULL,NULL),(9,'Otto',2300,2,4);
INSERT INTO HorasExtras VALUES
 (1,4,'2026-09-01',10),(2,4,'2026-09-02',11),(3,5,'2026-09-02',21),(4,6,'2026-09-03',7),
 (5,7,'2026-10-03',7),(6,9,'2026-10-04',30),(7,1,'2026-10-05',5),(8,1,'2026-09-06',5);`;

const novo = (d: Omit<DesafioSql, 'tipo'>): DesafioSql => ({ tipo: 'sql', ...d });

export const desafiosSql: DesafioSql[] = [
  novo({
    id: 'sql-funcionario-e-departamento', titulo: 'Todo mundo na lista', nivel: 'facil', assunto: 'LEFT JOIN', tema: 'consultas',
    leetcode: { numero: 175, slug: 'combine-two-tables', nome: 'Combine Two Tables' },
    enunciado: ['Liste o nome de cada funcionário e o nome do departamento dele. Quem não tem departamento também precisa aparecer, com NULL.'],
    colunas: ['Funcionario', 'Departamento'], ordemImporta: false,
    solucao: 'SELECT f.Nome, d.Nome FROM Funcionarios f LEFT JOIN Departamentos d ON d.Id = f.DepartamentoId',
    dicas: ['São 8 funcionários. Quantas linhas a sua consulta devolve?', 'INNER JOIN descarta quem não tem par.', 'LEFT JOIN mantém todas as linhas da tabela que vem primeiro.'],
    reflexao: 'O que aconteceria se você colocasse um filtro sobre o departamento no WHERE?',
  }),
  novo({
    id: 'sql-nunca-fez-hora-extra', titulo: 'Quem nunca fez hora extra', nivel: 'facil', assunto: 'NOT EXISTS', tema: 'consultas',
    leetcode: { numero: 183, slug: 'customers-who-never-order', nome: 'Customers Who Never Order' },
    enunciado: ['Liste o Id e o nome dos funcionários sem nenhum registro em HorasExtras.'],
    colunas: ['Id', 'Nome'], ordemImporta: false,
    solucao: 'SELECT f.Id, f.Nome FROM Funcionarios f WHERE NOT EXISTS (SELECT 1 FROM HorasExtras h WHERE h.FuncionarioId = f.Id)',
    dicas: ['Procure a ausência, não a presença.', 'LEFT JOIN com IS NULL resolve. NOT EXISTS também.', 'NOT IN tem um problema quando a lista contém NULL. Qual?'],
    reflexao: 'Por que NOT IN pode devolver zero linhas quando existe um NULL na subconsulta?',
  }),
  novo({
    id: 'sql-nomes-repetidos', titulo: 'Nomes repetidos', nivel: 'facil', assunto: 'GROUP BY', tema: 'consultas',
    leetcode: { numero: 182, slug: 'duplicate-emails', nome: 'Duplicate Emails' },
    enunciado: ['Descubra quais nomes aparecem em mais de um funcionário. Devolva o nome e a quantidade.'],
    colunas: ['Nome', 'Quantidade'], ordemImporta: false,
    solucao: 'SELECT Nome, COUNT(*) FROM Funcionarios GROUP BY Nome HAVING COUNT(*) > 1',
    dicas: ['Primeiro conte quantas vezes cada nome aparece.', 'Você precisa filtrar depois de agrupar.', 'WHERE filtra linhas, HAVING filtra grupos.'],
    reflexao: 'Se nome repetido fosse proibido, onde você colocaria essa regra no banco?',
  }),
  novo({
    id: 'sql-ganha-mais-que-o-gerente', titulo: 'Ganha mais que o gerente', nivel: 'facil', assunto: 'Autojunção', tema: 'consultas',
    leetcode: { numero: 181, slug: 'employees-earning-more-than-their-managers', nome: 'Employees Earning More Than Their Managers' },
    enunciado: ['GerenteId aponta para outro funcionário. Liste o nome de quem tem salário maior que o do próprio gerente.'],
    colunas: ['Nome'], ordemImporta: false,
    solucao: 'SELECT f.Nome FROM Funcionarios f JOIN Funcionarios g ON g.Id = f.GerenteId WHERE f.Salario > g.Salario',
    dicas: ['O gerente está na mesma tabela.', 'Use a tabela duas vezes, com apelidos diferentes.', 'Um apelido é o funcionário, o outro é o gerente dele.'],
    reflexao: 'Quem não tem gerente aparece no resultado? Por quê?',
  }),
  novo({
    id: 'sql-total-por-departamento', titulo: 'Total por departamento', nivel: 'facil', assunto: 'SUM e LEFT JOIN', tema: 'consultas',
    enunciado: ['Mostre cada departamento e o total de horas extras dos seus funcionários. Departamento sem nenhuma hora aparece com 0.', 'Ordene do maior total para o menor e, no empate, pelo nome.'],
    colunas: ['Departamento', 'Total'], ordemImporta: true,
    solucao: 'SELECT d.Nome, COALESCE(SUM(h.Horas), 0) AS Total FROM Departamentos d LEFT JOIN Funcionarios f ON f.DepartamentoId = d.Id LEFT JOIN HorasExtras h ON h.FuncionarioId = f.Id GROUP BY d.Id, d.Nome ORDER BY Total DESC, d.Nome',
    dicas: ['Comece pela tabela que não pode perder linhas.', 'A soma de nada é NULL, não 0.', 'COALESCE troca NULL por outro valor. No SQL Server, ISNULL também.'],
    reflexao: 'Por que é mais seguro agrupar por d.Id e d.Nome do que só por d.Nome?',
  }),
  novo({
    id: 'sql-segundo-maior-salario', titulo: 'Segundo maior salário', nivel: 'medio', assunto: 'Subconsulta', tema: 'consultas',
    leetcode: { numero: 176, slug: 'second-highest-salary', nome: 'Second Highest Salary' },
    enunciado: ['Devolva o segundo maior salário diferente. Se dois funcionários empatam no maior, o empate conta como um só.', 'O resultado é sempre uma linha: se não houver segundo, devolva NULL.'],
    colunas: ['SegundoMaior'], ordemImporta: false,
    solucao: 'SELECT MAX(Salario) FROM Funcionarios WHERE Salario < (SELECT MAX(Salario) FROM Funcionarios)',
    dicas: ['O segundo maior é o maior entre os que não são o maior.', 'Uma subconsulta acha o maior de todos.', 'MAX sobre nenhuma linha já devolve NULL.'],
    reflexao: 'Como você generalizaria para o n-ésimo maior?',
  }),
  novo({
    id: 'sql-maior-salario-por-departamento', titulo: 'Topo de cada departamento', nivel: 'medio', assunto: 'Janela', tema: 'consultas',
    leetcode: { numero: 184, slug: 'department-highest-salary', nome: 'Department Highest Salary' },
    enunciado: ['Para cada departamento, liste quem tem o maior salário. Se houver empate, todos os empatados aparecem.'],
    colunas: ['Departamento', 'Funcionario', 'Salario'], ordemImporta: false,
    solucao: 'SELECT d.Nome, f.Nome, f.Salario FROM Funcionarios f JOIN Departamentos d ON d.Id = f.DepartamentoId WHERE f.Salario = (SELECT MAX(x.Salario) FROM Funcionarios x WHERE x.DepartamentoId = f.DepartamentoId)',
    dicas: ['Descubra primeiro o maior salário de cada departamento.', 'Depois volte aos funcionários para achar os nomes.', 'RANK() OVER (PARTITION BY ...) dá 1 para todos os empatados no topo.'],
    reflexao: 'O que mudaria com ROW_NUMBER no lugar de RANK?',
  }),
  novo({
    id: 'sql-ranking-de-salarios', titulo: 'Ranking sem buracos', nivel: 'medio', assunto: 'DENSE_RANK', tema: 'consultas',
    leetcode: { numero: 178, slug: 'rank-scores', nome: 'Rank Scores' },
    enunciado: ['Liste nome, salário e posição de cada funcionário no ranking de salários. Empatados têm a mesma posição e a seguinte não pula número: 1, 2, 2, 3.', 'Ordene pela posição e, no empate, pelo Id.'],
    colunas: ['Nome', 'Salario', 'Posicao'], ordemImporta: true,
    solucao: 'SELECT Nome, Salario, DENSE_RANK() OVER (ORDER BY Salario DESC) AS Posicao FROM Funcionarios ORDER BY Posicao, Id',
    dicas: ['Função de janela calcula sem juntar as linhas.', 'Existem três parecidas: ROW_NUMBER, RANK e DENSE_RANK.', 'Compare a numeração das três depois de um empate.'],
    reflexao: 'Qual das três você usaria para paginar resultados?',
  }),
  novo({
    id: 'sql-top-2-horas', titulo: 'Os dois que mais fizeram horas', nivel: 'medio', assunto: 'ROW_NUMBER', tema: 'consultas',
    leetcode: { numero: 185, slug: 'department-top-three-salaries', nome: 'Department Top Three Salaries' },
    enunciado: ['Para cada departamento, mostre os dois funcionários com mais horas extras somadas. Em caso de empate, vale o menor Id.', 'Quem não tem hora extra ou departamento não entra. Ordene por departamento e depois pelo total, do maior para o menor.', 'A versão do LeetCode é parecida e classificada como difícil. Tente depois desta.'],
    colunas: ['Departamento', 'Funcionario', 'Total'], ordemImporta: true,
    solucao: `WITH Totais AS (
  SELECT f.Id, f.Nome, f.DepartamentoId, SUM(h.Horas) AS Total
  FROM Funcionarios f JOIN HorasExtras h ON h.FuncionarioId = f.Id GROUP BY f.Id, f.Nome, f.DepartamentoId
), Numerados AS (
  SELECT t.*, ROW_NUMBER() OVER (PARTITION BY DepartamentoId ORDER BY Total DESC, Id) AS Linha FROM Totais t
)
SELECT d.Nome, n.Nome, n.Total FROM Numerados n JOIN Departamentos d ON d.Id = n.DepartamentoId WHERE n.Linha <= 2 ORDER BY d.Nome, n.Total DESC, n.Id`,
    dicas: ['Resolva em etapas: some, numere, filtre.', 'Uma CTE (WITH) deixa cada etapa com nome.', 'Não dá para filtrar a função de janela no mesmo WHERE. Por isso ela vai em uma etapa anterior.'],
    reflexao: 'Por que o banco não aceita ROW_NUMBER() no WHERE da mesma consulta?',
  }),
  novo({
    id: 'sql-acumulado', titulo: 'Total acumulado', nivel: 'medio', assunto: 'Janela', tema: 'consultas',
    enunciado: ['Liste cada lançamento de hora extra com o dia, as horas e o acumulado até aquele lançamento, somando todos os funcionários.', 'A ordem é por dia e depois por Id.'],
    colunas: ['Dia', 'Horas', 'Acumulado'], ordemImporta: true,
    solucao: 'SELECT Dia, Horas, SUM(Horas) OVER (ORDER BY Dia, Id) AS Acumulado FROM HorasExtras ORDER BY Dia, Id',
    dicas: ['SUM também funciona como função de janela.', 'SUM(...) OVER (ORDER BY ...) soma do começo até a linha atual.', 'Se dois lançamentos são do mesmo dia, o Id desempata.'],
    reflexao: 'O que muda no acumulado se você ordenar só por Dia e houver dois lançamentos no mesmo dia?',
  }),
  novo({
    id: 'sql-acima-do-limite', titulo: 'Passou do limite no mês', nivel: 'medio', assunto: 'HAVING', tema: 'consultas',
    enunciado: ['Encontre quem fez 10 horas extras ou mais em um mesmo mês. Mostre o nome, o mês no formato "2026-10" e o total.', 'Aqui o dia é um texto no formato "2026-10-03", então substr(Dia, 1, 7) devolve o mês.'],
    colunas: ['Nome', 'Mes', 'Total'], ordemImporta: false,
    solucao: "SELECT f.Nome, substr(h.Dia, 1, 7) AS Mes, SUM(h.Horas) FROM HorasExtras h JOIN Funcionarios f ON f.Id = h.FuncionarioId GROUP BY f.Id, f.Nome, substr(h.Dia, 1, 7) HAVING SUM(h.Horas) >= 10",
    dicas: ['O grupo aqui é uma pessoa em um mês.', 'Agrupe pelas duas coisas ao mesmo tempo.', 'O filtro é sobre a soma, então vai no HAVING.'],
    reflexao: 'No SQL Server, com a coluna do tipo date, como você agruparia por mês sem perder o uso do índice?',
  }),
  novo({
    id: 'sql-acima-da-media', titulo: 'Acima da média do departamento', nivel: 'medio', assunto: 'AVG', tema: 'consultas',
    enunciado: ['Liste os funcionários com salário acima da média do próprio departamento. Mostre o departamento, o nome e o salário.'],
    colunas: ['Departamento', 'Nome', 'Salario'], ordemImporta: false,
    solucao: 'SELECT d.Nome, f.Nome, f.Salario FROM Funcionarios f JOIN Departamentos d ON d.Id = f.DepartamentoId WHERE f.Salario > (SELECT AVG(x.Salario) FROM Funcionarios x WHERE x.DepartamentoId = f.DepartamentoId)',
    dicas: ['Cada linha precisa ser comparada com um número diferente.', 'Uma subconsulta pode usar uma coluna da consulta de fora.', 'AVG(Salario) OVER (PARTITION BY DepartamentoId) também resolve, dentro de uma CTE.'],
    reflexao: 'No SQL Server, AVG de uma coluna int devolve int. Que erro isso pode causar?',
  }),
];
