const API_URL = 'http://localhost:5000';

// Função responsável por realizar as requisições HTTP
async function requisicao(endpoint, options = {}) {
  const resposta = await fetch(`${API_URL}${endpoint}`, options);

  if (!resposta.ok) {
    throw new Error(`Erro na requisição: ${resposta.status}`);
  }

  if (resposta.status === 204) {
    return null;
  }

  return resposta.json();
}

// Consultando todas as instituições
export function listarInstituicoes() {
  return requisicao('/instituicoesensino');
}

// Cadastrando uma instituição
export function cadastrarInstituicao(instituicao) {
  return requisicao('/instituicoesensino', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(instituicao)
  });
}

// Atualizando uma instituição
export function atualizarInstituicao(id, instituicao) {
  return requisicao(`/instituicoesensino/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(instituicao)
  });
}

// Excluindo uma instituição
export function excluirInstituicao(id) {
  return requisicao(`/instituicoesensino/${id}`, {
    method: 'DELETE'
  });
}

// Consultando estados em ordem alfabética
export function listarEstados() {
  return requisicao('/estados?_sort=nome');
}

// Consultando municípios de um determinado estado
export function listarMunicipiosPorUF(ufId) {
  return requisicao(`/municipios?uf_id=${ufId}&_sort=nome`);
}