import type { Fonte } from './tipos.ts';

export const docs = (caminho: string, titulo: string): Fonte => ({ tipo: 'docs', titulo, autor: 'Microsoft Learn', idioma: 'pt', url: `https://learn.microsoft.com/pt-br/${caminho}` });
export const video = (id: string, titulo: string, autor: string, idioma: 'pt' | 'en' = 'pt'): Fonte => ({ tipo: 'video', titulo, autor, idioma, url: `https://www.youtube.com/watch?v=${id}` });
export const artigo = (url: string, titulo: string, autor: string, idioma: 'pt' | 'en' = 'pt'): Fonte => ({ tipo: 'artigo', titulo, autor, idioma, url });
export const livro = (url: string, titulo: string, autor: string, idioma: 'pt' | 'en' = 'pt'): Fonte => ({ tipo: 'livro', titulo, autor, idioma, url });

/** Lugares para acompanhar sempre, além das fontes de cada tema. */
export const biblioteca: { grupo: string; descricao: string; itens: Fonte[] }[] = [
  { grupo: 'Documentação', descricao: 'Comece por aqui quando tiver dúvida sobre como algo funciona.', itens: [
    docs('dotnet/csharp/', 'Documentação do C#'),
    docs('aspnet/core/', 'Documentação do ASP.NET Core'),
    docs('ef/core/', 'Documentação do EF Core'),
    docs('sql/sql-server/', 'Documentação do SQL Server'),
    docs('training/dotnet/', 'Treinamentos gratuitos de .NET'),
  ] },
  { grupo: 'Professores e canais em português', descricao: 'Aulas gratuitas no YouTube e sites dos próprios professores.', itens: [
    { tipo: 'video', titulo: 'Jose Carlos Macoratti', autor: 'C#, EF Core e arquitetura', idioma: 'pt', url: 'https://www.youtube.com/@josecarlosmacoratti' },
    artigo('https://www.macoratti.net/', 'macoratti.net', 'Artigos do professor Macoratti'),
    { tipo: 'video', titulo: 'balta', autor: 'André Baltieri, .NET', idioma: 'pt', url: 'https://www.youtube.com/@baltaio' },
    { tipo: 'video', titulo: 'Canal dotNET', autor: 'Renato Groffe e convidados', idioma: 'pt', url: 'https://www.youtube.com/@CanalDotNET' },
    { tipo: 'video', titulo: 'Bóson Treinamentos', autor: 'Fábio dos Reis, SQL e lógica', idioma: 'pt', url: 'https://www.youtube.com/@bosontreinamentos' },
    { tipo: 'video', titulo: 'Rodrigo Branas', autor: 'Arquitetura e testes', idioma: 'pt', url: 'https://www.youtube.com/@RodrigoBranas' },
    { tipo: 'video', titulo: 'Otavio Lemos', autor: 'Engenharia de software', idioma: 'pt', url: 'https://www.youtube.com/@otaviolemos' },
  ] },
  { grupo: 'Para treinar o inglês junto', descricao: 'Boa parte do conteúdo mais recente de .NET sai primeiro em inglês.', itens: [
    { tipo: 'video', titulo: 'Nick Chapsas', autor: 'Novidades e boas práticas em .NET', idioma: 'en', url: 'https://www.youtube.com/@nickchapsas' },
    { tipo: 'video', titulo: 'dotnet', autor: 'Canal oficial do time do .NET', idioma: 'en', url: 'https://www.youtube.com/@dotnet' },
    { tipo: 'video', titulo: 'NeetCode', autor: 'Explicações dos problemas do LeetCode', idioma: 'en', url: 'https://www.youtube.com/@NeetCode' },
    artigo('https://andrewlock.net/', 'Andrew Lock', 'ASP.NET Core em profundidade', 'en'),
    artigo('https://www.milanjovanovic.tech/blog', 'Milan Jovanović', 'Arquitetura e EF Core', 'en'),
  ] },
  { grupo: 'Prática', descricao: 'Quando os desafios daqui ficarem fáceis.', itens: [
    artigo('https://leetcode.com/problemset/', 'LeetCode', 'Banco de problemas', 'en'),
    artigo('https://neetcode.io/practice', 'NeetCode', 'Problemas em ordem de estudo', 'en'),
    artigo('https://exercism.org/tracks/csharp', 'Exercism, trilha de C#', 'Exercícios com mentoria', 'en'),
    artigo('https://roadmap.sh/aspnet-core', 'roadmap.sh, ASP.NET Core', 'Mapa de estudos da comunidade', 'en'),
  ] },
];
