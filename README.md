# Censo Escolar Web — Atividade 5

## Sobre o projeto

O CensoEscolarWeb é uma aplicação web desenvolvida para a disciplina de Programação Web I do curso de Tecnologia em Sistemas para Internet (TSI), do IFPB — Campus Guarabira.

O projeto tem como objetivo disponibilizar uma interface para consulta e gerenciamento de instituições de ensino, utilizando como base os dados do Censo Escolar 2025.

Nesta etapa, foi realizada a integração com o projeto CensoEscolarDataPy, utilizando uma API REST simulada através do JSON Server.

## Tecnologias utilizadas

- React
- JavaScript
- Vite
- Bootstrap
- React Bootstrap
- React Router DOM
- React Icons
- JSON Server (backend)
- ESLint
- Git e GitHub

## Funcionalidades

- Página inicial com carrossel e indicadores educacionais.
- Consulta de instituições de ensino.
- Pesquisa pelo nome da instituição.
- Filtragem por município.
- Ordenação pela quantidade de matrículas.
- Paginação dos resultados.
- Cadastro de instituições através de um modal.
- Edição de instituições cadastradas.
- Exclusão de instituições.
- Seleção dinâmica de UFs e municípios.
- Preenchimento automático dos códigos geográficos.
- Validação dos dados do formulário.
- Integração com a API REST.

## Arquitetura do projeto

A aplicação está organizada em dois repositórios:

**CensoEscolarWeb:** responsável pela interface, interação com o usuário, formulários, filtros, paginação e apresentação dos dados.

**CensoEscolarDataPy:** responsável pelo processamento, armazenamento e disponibilização dos dados através do JSON Server.

A comunicação entre os projetos ocorre através de requisições HTTP.

## Métodos HTTP utilizados

| Método | Finalidade |
|---|---|
| GET | Consultar registros |
| POST | Cadastrar instituições |
| PATCH | Atualizar instituições |
| DELETE | Excluir instituições |

## Endpoints da API

| Endpoint | Finalidade |
|---|---|
| /instituicoesensino | Listagem e cadastro de instituições |
| /instituicoesensino/:id | Edição e exclusão de instituições |
| /estados | Listagem das unidades federativas |
| /municipios | Listagem dos municípios |
| /municipios?uf_id=25 | Listagem dos municípios da Paraíba |

## Como executar o projeto

É necessário possuir o Node.js, o npm e o Git instalados.

### 1. Configurando o backend

Clonando o repositório CensoEscolarDataPy:

```bash
git clone -b atividade5 https://github.com/lukazesz/CensoEscolarDataPy.git
cd CensoEscolarDataPy
npm install
npm start
```

A API estará disponível em:

http://localhost:5000

### 2. Configurando o frontend

Em outro terminal, clonando o repositório CensoEscolarWeb:

```bash
git clone -b atividade5 https://github.com/lukazesz/CensoEscolarDataApp.git CensoEscolarWeb
cd CensoEscolarWeb
npm install
npm run dev
```

A aplicação estará disponível, por padrão, em:

http://localhost:5173

Os dois projetos devem permanecer em execução simultaneamente.

## Melhorias implementadas na Atividade 5

- Centralização dos dados no CensoEscolarDataPy.
- Implementação das operações CRUD.
- Utilização de um único formulário para cadastro e edição.
- Utilização de um handleChange compartilhado.
- Integração dos dados de UFs e municípios.
- Centralização das requisições HTTP no arquivo api.js.
- Remoção dos arquivos redundantes do frontend.
- Integração dos indicadores da página inicial com a API.
- Correção das vulnerabilidades identificadas nas dependências.
- Redução do tamanho do bundle JavaScript em aproximadamente 87,46%.

## Validação do projeto

Foram utilizados os seguintes comandos para verificar a qualidade do código, a compilação e as dependências:

```bash
npm run lint
npm run build
npm audit
```

Durante a validação final, o projeto apresentou compilação bem-sucedida, nenhum erro no ESLint e nenhuma vulnerabilidade identificada pelo npm audit.

## Repositórios

- [CensoEscolarWeb — Atividade 5](https://github.com/lukazesz/CensoEscolarDataApp/tree/atividade5)
- [CensoEscolarDataPy — Atividade 5](https://github.com/lukazesz/CensoEscolarDataPy/tree/atividade5)

## Autor

Lucas da Silva Santos

Tecnologia em Sistemas para Internet

IFPB — Campus Guarabira