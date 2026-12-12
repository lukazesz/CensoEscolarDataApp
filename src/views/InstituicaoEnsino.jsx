import { useState, useEffect } from "react";
import { FaTrash, FaPlus, FaEdit } from "react-icons/fa";
import { Button } from "react-bootstrap";
import { listarInstituicoes, excluirInstituicao, cadastrarInstituicao, atualizarInstituicao } from "../services/api";
import ModalInstituicao from "../components/ModalInstituicao";

function InstituicaoEnsino() {
  // Armazenando as instituições recebidas da API e os valores dos filtros
  const [instituicoes, setInstituicoes] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [municipioSelecionado, setMunicipioSelecionado] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);

  // Iniciando o modal fechado e permitindo sua abertura pelo botão de inclusão
  const [modalAberto, setModalAberto] = useState(false);
  // Armazenando a instituição selecionada para edição; null indica um novo cadastro.
  const [instituicaoSelecionada, setInstituicaoSelecionada] = useState(null);

  function abrirCadastro() {
    setInstituicaoSelecionada(null);
    setModalAberto(true);
  }

  function abrirEdicao(instituicao) {
    setInstituicaoSelecionada(instituicao);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setInstituicaoSelecionada(null);
  }

  // Definindo quantas instituições serão exibidas por página
  const itensPorPagina = 10;

  // Buscando as instituições na API quando a página é carregada
  useEffect(() => {
    async function carregarInstituicoes() {
      try {
        // Centralizando a requisição HTTP no arquivo api.js
        const dados = await listarInstituicoes();
        setInstituicoes(dados);
      } catch (erro) {
        console.error("Erro ao carregar instituições:", erro);
        alert("Não foi possível carregar as instituições.");
      }
    }

    carregarInstituicoes();
  }, []);

  // Recebendo os dados do modal e cadastra a instituição pela API.
  async function salvarInstituicao(dados) {
    // Atualizando o registro pelo ID original quando existe uma instituição selecionada.
    if (instituicaoSelecionada) {
      const id = instituicaoSelecionada.id;
      const atualizada = await atualizarInstituicao(id, dados);

      // Substituindo somente o registro editado e mantém os demais na lista.
      setInstituicoes((anteriores) => anteriores.map((item) =>
        item.id === id ? atualizada : item
      ));
      setPesquisa(atualizada.no_entidade);
      setMunicipioSelecionado("");
      setPaginaAtual(1);
      return;
    }

    // Prosseguindo com o cadastro normal quando não existe uma seleção.
    // Verificando se o código já existe para evitar registros duplicados.
    if (instituicoes.some((item) => Number(item.co_entidade) === dados.co_entidade)) {
      throw new Error("Já existe uma instituição com esse código.");
    }

    // Utilizando o código da instituição como ID, seguindo o padrão dos registros existentes.
    const novaInstituicao = await cadastrarInstituicao({
      ...dados,
      id: String(dados.co_entidade),
    });

    // Incluindo o registro retornado pela API sem recarregar a página.
    setInstituicoes((anteriores) => [...anteriores, novaInstituicao]);

    // Pesquisando pelo nome cadastrado para facilitar a visualização do novo registro.
    setPesquisa(novaInstituicao.no_entidade);
    setMunicipioSelecionado("");
    setPaginaAtual(1);
  }

  // Solicitando uma confirmação antes de excluir uma instituição
  async function removerInstituicao(id) {
    const confirmar = window.confirm(
      "Deseja realmente excluir esta instituição?",
    );

    if (!confirmar) {
      return;
    }

    try {
      // Excluindo o registro através da API
      await excluirInstituicao(id);

      // Atualizando a lista sem precisar recarregar toda a página
      setInstituicoes((anteriores) =>
        anteriores.filter((instituicao) => instituicao.id !== id),
      );
    } catch (erro) {
      console.error("Erro ao excluir instituição:", erro);
      alert("Não foi possível excluir a instituição.");
    }
  }

  // Utilizando Set para remover municípios repetidos e depois ordena os nomes
  const municipios = [
    ...new Set(
      instituicoes
        .map((instituicao) => instituicao.no_municipio)
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));

  // Aplicando os filtros de nome e município ao mesmo tempo
  const instituicoesFiltradas = instituicoes.filter((instituicao) => {
    // Convertendo os textos para minúsculas para facilitar a comparação
    const nome = (instituicao.no_entidade || "").toLowerCase();
    const termo = pesquisa.trim().toLowerCase();

    const correspondeNome = nome.includes(termo);

    // Considerando todos os municípios quando nenhum estiver selecionado
    const correspondeMunicipio =
      municipioSelecionado === "" ||
      instituicao.no_municipio === municipioSelecionado;

    return correspondeNome && correspondeMunicipio;
  });

  // Ordenando pela quantidade de matrículas, da maior para a menor
  // Criando uma cópia do array para não alterar a lista original
  const instituicoesOrdenadas = [...instituicoesFiltradas].sort(
    (a, b) => Number(b.qt_mat_bas || 0) - Number(a.qt_mat_bas || 0),
  );

  // Arredondando para cima para incluir a última página, mesmo que incompleta
  const totalPaginas = Math.ceil(instituicoesOrdenadas.length / itensPorPagina);

  // Evitando exibir uma página inexistente após uma exclusão ou filtragem
  const paginaValida = Math.min(paginaAtual, Math.max(1, totalPaginas));

  // Calculando os índices inicial e final da página atual
  const indiceInicial = (paginaValida - 1) * itensPorPagina;
  const indiceFinal = indiceInicial + itensPorPagina;

  // Utilizando slice para selecionar apenas os registros da página atual
  const ranking = instituicoesOrdenadas.slice(indiceInicial, indiceFinal);

  // Formatando os números de acordo com o padrão brasileiro
  const formatarNumero = (valor) => Number(valor || 0).toLocaleString("pt-BR");

  // Retornando à primeira página ao pesquisar para exibir os novos resultados
  const handlePesquisa = (evento) => {
    setPesquisa(evento.target.value);
    setPaginaAtual(1);
  };

  // Retornando à primeira página quando o filtro de município é alterado
  const handleMunicipio = (evento) => {
    setMunicipioSelecionado(evento.target.value);
    setPaginaAtual(1);
  };

  return (
    <main className="container py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold">Instituições de Ensino</h1>
        <p className="text-secondary">
          Consulte as instituições de ensino da Paraíba no Censo Escolar 2025.
        </p>
      </div>

      {/* Exibindo os campos de pesquisa e filtro de município */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-7">
          <label htmlFor="pesquisa" className="form-label fw-semibold">
            Pesquisar instituição
          </label>
          <input
            type="text"
            id="pesquisa"
            className="form-control"
            placeholder="Digite o nome da instituição..."
            value={pesquisa}
            onChange={handlePesquisa}
          />
        </div>

        <div className="col-12 col-md-5">
          <label htmlFor="municipio" className="form-label fw-semibold">
            Filtrar por município
          </label>
          <select
            id="municipio"
            className="form-select"
            value={municipioSelecionado}
            onChange={handleMunicipio}
          >
            <option value="">Todos os municípios</option>
            {municipios.map((municipio) => (
              <option key={municipio} value={municipio}>
                {municipio}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Organizando a tabela e os controles de paginação em um card */}
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Instituições de Ensino</h5>

            {/* Agrupando o contador de resultados e o botão de inclusão */}
            <div className="d-flex align-items-center gap-3">
              <span className="badge bg-secondary">
                {instituicoesFiltradas.length} resultado(s)
              </span>

              {/* Utilizando o Button do React Bootstrap para abrir o modal */}
              <Button
                type="button"
                variant="primary"
                onClick={abrirCadastro}
                title="Cadastrar instituição"
                aria-label="Cadastrar instituição"
              >
                <FaPlus />
              </Button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Posição</th>
                  <th>Instituição</th>
                  <th>Município</th>
                  <th className="text-end">Matrículas</th>
                  <th className="text-center">Ações</th>
                </tr>
              </thead>

              <tbody>
                {/* Verificando se existem resultados antes de montar as linhas */}
                {ranking.length > 0 ? (
                  ranking.map((instituicao, indice) => (
                    <tr key={instituicao.id}>
                      <td>
                        {/* Mantendo a posição do ranking entre as páginas */}
                        <span className="badge bg-primary">
                          {indiceInicial + indice + 1}º
                        </span>
                      </td>
                      <td className="fw-semibold">{instituicao.no_entidade}</td>
                      <td>{instituicao.no_municipio}</td>
                      <td className="text-end fw-bold">
                        {formatarNumero(instituicao.qt_mat_bas)}
                      </td>

                      {/* Passando o ID do registro para a função de exclusão */}
                      <td className="text-center">
                        {/* Abrindo o mesmo formulário com os dados da instituição escolhida. */}
                        <Button
                          type="button"
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          title="Editar instituição"
                          aria-label={`Editar ${instituicao.no_entidade}`}
                          onClick={() => abrirEdicao(instituicao)}
                        >
                          <FaEdit />
                        </Button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          title="Excluir instituição"
                          aria-label={`Excluir ${instituicao.no_entidade}`}
                          onClick={() => removerInstituicao(instituicao.id)}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-secondary">
                      Nenhuma instituição encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Exibindo a paginação somente quando existem resultados */}
          {totalPaginas > 0 && (
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 mt-4">
              <p className="text-secondary mb-0">
                Página {paginaValida} de {totalPaginas}
              </p>

              {/* Desabilitando os botões quando a página atinge os limites da paginação */}
              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-primary"
                  disabled={paginaValida === 1}
                  onClick={() => setPaginaAtual(paginaValida - 1)}
                >
                  Anterior
                </button>
                <button
                  className="btn btn-outline-primary"
                  disabled={paginaValida >= totalPaginas}
                  onClick={() => setPaginaAtual(paginaValida + 1)}
                >
                  Próxima
                </button>
              </div>

              {/* Mostrando o intervalo de registros exibidos na página */}
              <p className="text-secondary mb-0">
                Exibindo {indiceInicial + 1} até{" "}
                {Math.min(indiceFinal, instituicoesFiltradas.length)} de{" "}
                {instituicoesFiltradas.length}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Renderizando o modal apenas quando modalAberto for verdadeiro.
          Passando onClose como prop para que o modal possa solicitar seu fechamento. */}
      {modalAberto && (
        <ModalInstituicao
          onClose={fecharModal}
          instituicao={instituicaoSelecionada}
          onSalvar={salvarInstituicao}
        />
      )}
    </main>
  );
}

export default InstituicaoEnsino;
