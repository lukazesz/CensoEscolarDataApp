import { useState, useEffect } from 'react';
import { listarInstituicoes } from '../services/api';

function Home() {
  // Armazenando os dados recebidos da API e o estado da consulta
  const [dados, setDados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Buscando as instituições ao carregar a página
  useEffect(() => {
    let ativo = true;

    async function carregarInstituicoes() {
      try {
        const resposta = await listarInstituicoes();
        if (!Array.isArray(resposta)) {
          throw new Error('Formato de dados inesperado.');
        }
        if (ativo) setDados(resposta);
      } catch (erro) {
        console.error('Erro ao carregar indicadores:', erro);
        if (ativo) setErro('Não foi possível carregar os indicadores. Verifique se a API está em execução.');
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarInstituicoes();

    // Evitando atualizações de estado após sair da página
    return () => { ativo = false; };
  }, []);

  // Filtrando os registros da Paraíba referentes ao Censo Escolar 2025
  const instituicoes = dados.filter(instituicao =>
    Number(instituicao.co_uf) === 25 && Number(instituicao.nu_ano_censo) === 2025
  );

  // Calculando o total de instituições
  const totalInstituicoes = instituicoes.length;

  // Calculando o total de matrículas da educação básica
  const totalMatriculas = instituicoes.reduce(
    (total, instituicao) => total + (Number(instituicao.qt_mat_bas) || 0),
    0
  );

  // Identificando os municípios sem repetições
  const totalMunicipios = new Set(
    instituicoes.map(instituicao => instituicao.co_municipio).filter(Boolean).map(Number)
  ).size;

  // Calculando o total de matrículas do ensino fundamental
  const totalFundamental = instituicoes.reduce(
    (total, instituicao) => total + (Number(instituicao.qt_mat_fund) || 0),
    0
  );

  // Verificando se existem registros sem a quantidade de matrículas do fundamental
  const fundamentalIncompleto = instituicoes.some(instituicao =>
    instituicao.qt_mat_fund == null || instituicao.qt_mat_fund === '' ||
    !Number.isFinite(Number(instituicao.qt_mat_fund))
  );

  // Formatando os números no padrão brasileiro
  const formatarNumero = (valor) => {
    return valor.toLocaleString('pt-BR');
  };

  return (
    <main>

      {/* Apresentando o projeto */}
      <section className="container py-5 text-center">
        <h1 className="display-4 fw-bold">
          Censo Escolar 2025
        </h1>

        <p className="lead text-secondary">
          Conheça os dados da educação básica do estado da Paraíba.
        </p>
      </section>

      {/* Exibindo o carrossel */}
      <section className="container mb-5">

        <div
          id="carouselCenso"
          className="carousel slide"
          data-bs-ride="carousel"
        >

          <div className="carousel-indicators">
            <button
              type="button"
              data-bs-target="#carouselCenso"
              data-bs-slide-to="0"
              className="active"
              aria-current="true"
              aria-label="Imagem 1"
            ></button>

            <button
              type="button"
              data-bs-target="#carouselCenso"
              data-bs-slide-to="1"
              aria-label="Imagem 2"
            ></button>

            <button
              type="button"
              data-bs-target="#carouselCenso"
              data-bs-slide-to="2"
              aria-label="Imagem 3"
            ></button>
          </div>

          <div className="carousel-inner rounded-4">

            <div className="carousel-item active">
              <img
                src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1200"
                className="d-block w-100 imagem-carrossel"
                alt="Sala de aula"
              />

              <div className="carousel-caption">
                <h3>Educação na Paraíba</h3>
                <p>Conhecendo a realidade da educação no estado.</p>
              </div>
            </div>

            <div className="carousel-item">
              <img
                src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1200"
                className="d-block w-100 imagem-carrossel"
                alt="Livros e materiais educacionais"
              />

              <div className="carousel-caption">
                <h3>Conhecimento e aprendizagem</h3>
                <p>Dados que ajudam a compreender a educação.</p>
              </div>
            </div>

            <div className="carousel-item">
              <img
                src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200"
                className="d-block w-100 imagem-carrossel"
                alt="Estudantes em ambiente escolar"
              />

              <div className="carousel-caption">
                <h3>O futuro começa na educação</h3>
                <p>Informações sobre as instituições de ensino paraibanas.</p>
              </div>
            </div>

          </div>

          <button
            className="carousel-control-prev"
            type="button"
            data-bs-target="#carouselCenso"
            data-bs-slide="prev"
          >
            <span className="carousel-control-prev-icon"></span>
          </button>

          <button
            className="carousel-control-next"
            type="button"
            data-bs-target="#carouselCenso"
            data-bs-slide="next"
          >
            <span className="carousel-control-next-icon"></span>
          </button>

        </div>
      </section>

      {/* Exibindo os cartões de informações */}
      <section className="container pb-5">

        <div className="text-center mb-4">
          <h2 className="fw-bold">A educação em números</h2>
          <p className="text-secondary">
            Indicadores calculados a partir do Censo Escolar 2025.
          </p>
        </div>

        {/* Informando o andamento da consulta ou possíveis erros */}
        {carregando ? (
          <p className="text-center text-secondary" role="status">Carregando indicadores...</p>
        ) : erro ? (
          <div className="alert alert-danger" role="alert">{erro}</div>
        ) : (
        <div className="row g-4">

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card card-estatistica h-100 text-center p-3">
              <div className="card-body">
                <h6 className="text-secondary">
                  Instituições de Ensino
                </h6>

                <h2 className="fw-bold text-primary">
                  {formatarNumero(totalInstituicoes)}
                </h2>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card card-estatistica h-100 text-center p-3">
              <div className="card-body">
                <h6 className="text-secondary">
                  Matrículas na Educação Básica
                </h6>

                <h2 className="fw-bold text-primary">
                  {formatarNumero(totalMatriculas)}
                </h2>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card card-estatistica h-100 text-center p-3">
              <div className="card-body">
                <h6 className="text-secondary">
                  Municípios
                </h6>

                <h2 className="fw-bold text-primary">
                  {formatarNumero(totalMunicipios)}
                </h2>
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-3">
            <div className="card card-estatistica h-100 text-center p-3">
              <div className="card-body">
                <h6 className="text-secondary">
                  Matrículas no Ensino Fundamental
                </h6>

                <h2 className="fw-bold text-primary">
                  {formatarNumero(totalFundamental)}
                  {fundamentalIncompleto && "*"}
                </h2>
              </div>
            </div>
          </div>

        </div>
        )}
        {!carregando && !erro && fundamentalIncompleto && (
          <p className="text-secondary small mt-3 mb-0">
            * Total parcial: existem instituições sem informação de matrículas no ensino fundamental.
          </p>
        )}
      </section>

    </main>
  );
}

export default Home;
