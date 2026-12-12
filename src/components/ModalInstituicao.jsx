import { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import { listarEstados, listarMunicipiosPorUF } from '../services/api';

// Definindo os valores iniciais dos nove campos do formulário.
const formularioInicial = {
  no_entidade: '',
  co_entidade: '',
  no_uf: '',
  sg_uf: '',
  co_uf: '',
  no_municipio: '',
  co_municipio: '',
  nu_ano_censo: 2025,
  qt_mat_bas: ''
};

function ModalInstituicao({ onClose, onSalvar, instituicao }) {
  // Utilizando um único estado para guardar todos os dados do formulário.
  // Preenchendo os nove campos do formulário quando recebe uma instituição.
  // Utilizando os valores iniciais do cadastro caso contrário.
  const editando = Boolean(instituicao);
  const [form, setForm] = useState(() => Object.fromEntries(
    Object.entries(formularioInicial).map(([campo, valor]) => [
      campo, String(instituicao?.[campo] ?? valor)
    ])
  ));
  const [estados, setEstados] = useState([]);
  const [consultaMunicipios, setConsultaMunicipios] = useState({ uf: '', dados: [], erro: '' });
  const [erroEstados, setErroEstados] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [erroSalvamento, setErroSalvamento] = useState('');

  // Buscando os estados quando o modal é aberto.
  useEffect(() => {
    let ativo = true;
    async function carregarEstados() {
      try {
        const dados = await listarEstados();
        if (ativo) setEstados(dados);
      } catch (erro) {
        console.error(erro);
        if (ativo) setErroEstados('Não foi possível carregar os estados.');
      }
    }
    carregarEstados();
    // Evitando atualizar o estado caso o modal já tenha sido fechado.
    return () => { ativo = false; };
  }, []);

  // Buscando somente os municípios da UF sempre que seu código muda.
  useEffect(() => {
    if (!form.co_uf) return;
    let ativo = true;
    const uf = String(form.co_uf);
    async function carregarMunicipios() {
      try {
        const dados = await listarMunicipiosPorUF(uf);
        if (ativo) setConsultaMunicipios({ uf, dados, erro: '' });
      } catch (erro) {
        console.error(erro);
        if (ativo) setConsultaMunicipios({ uf, dados: [], erro: 'Não foi possível carregar os municípios.' });
      }
    }
    carregarMunicipios();
    // Ignorando respostas antigas se o usuário trocar de estado rapidamente.
    return () => { ativo = false; };
  }, [form.co_uf]);

  // Mostrando somente os municípios que pertencem à UF selecionada atualmente.
  const consultaAtual = consultaMunicipios.uf === String(form.co_uf);
  const municipios = consultaAtual ? consultaMunicipios.dados : [];
  const carregandoMunicipios = Boolean(form.co_uf) && !consultaAtual;
  const erroMunicipios = consultaAtual ? consultaMunicipios.erro : '';

  // Utilizando o mesmo handleChange para todos os campos editáveis.
  function handleChange(event) {
    const { name, value } = event.target;

    // Preenchendo os dados da UF selecionada e limpando o município anterior.
    if (name === 'co_uf') {
      const estado = estados.find((item) => String(item.id) === value);
      setConsultaMunicipios({ uf: '', dados: [], erro: '' });
      setForm((anterior) => ({
        ...anterior,
        co_uf: estado ? String(estado.id) : '',
        no_uf: estado?.nome || '',
        sg_uf: estado?.sigla || '',
        co_municipio: '',
        no_municipio: ''
      }));
      return;
    }

    // Armazenando o nome e o código do município selecionado.
    if (name === 'co_municipio') {
      const municipio = municipios.find((item) => String(item.id) === value);
      setForm((anterior) => ({
        ...anterior,
        co_municipio: municipio ? String(municipio.id) : '',
        no_municipio: municipio?.nome || ''
      }));
      return;
    }

    // Utilizando o name nos demais campos para identificar qual propriedade atualizar.
    setForm((anterior) => ({ ...anterior, [name]: value }));
  }

  // Convertendo os campos numéricos antes de enviar os dados para a API.
  async function handleSubmit(event) {
    event.preventDefault();
    if (salvando) return;
    setErroSalvamento('');

    if (!form.no_entidade.trim() || !form.co_uf || !form.co_municipio) {
      setErroSalvamento('Preencha o nome e selecione a UF e o município.');
      return;
    }

    const dados = {
      ...form,
      no_entidade: form.no_entidade.trim(),
      co_entidade: Number(form.co_entidade),
      co_uf: Number(form.co_uf),
      co_municipio: Number(form.co_municipio),
      nu_ano_censo: Number(form.nu_ano_censo),
      qt_mat_bas: Number(form.qt_mat_bas)
    };

    // Aguardando o salvamento terminar para evitar envios repetidos.
    setSalvando(true);
    try {
      await onSalvar(dados);
      // Fechando o modal somente quando a API confirma o salvamento.
      onClose();
    } catch (erro) {
      console.error('Erro ao salvar:', erro);
      setErroSalvamento(erro.message || 'Não foi possível salvar a instituição.');
      setSalvando(false);
    }
  }

  return (
    <Modal show onHide={salvando ? undefined : onClose} backdrop={salvando ? "static" : true} keyboard={!salvando} size="lg" centered>
      <Modal.Header closeButton={!salvando}>
        <Modal.Title>{editando ? "Editar instituição de ensino" : "Cadastrar instituição de ensino"}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {(erroEstados || erroMunicipios) && (
            <Alert variant="danger">{erroEstados || erroMunicipios}</Alert>
          )}
          {erroSalvamento && <Alert variant="danger">{erroSalvamento}</Alert>}
          <fieldset disabled={salvando}>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Group controlId="no_entidade">
                <Form.Label>Nome da instituição</Form.Label>
                <Form.Control name="no_entidade" value={form.no_entidade} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="co_entidade">
                <Form.Label>Código da instituição</Form.Label>
                <Form.Control type="number" name="co_entidade" value={form.co_entidade} onChange={handleChange} min="1" readOnly={editando} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="nu_ano_censo">
                <Form.Label>Ano do censo</Form.Label>
                <Form.Control type="number" name="nu_ano_censo" value={form.nu_ano_censo} onChange={handleChange} min="1" required />
              </Form.Group>
            </Col>
            {/* Utilizando o código da UF como valor da opção para identificar o estado. */}
            <Col md={6}>
              <Form.Group controlId="co_uf_select">
                <Form.Label>Unidade federativa</Form.Label>
                <Form.Select name="co_uf" value={form.co_uf} onChange={handleChange} required>
                  <option value="">{estados.length ? 'Selecione uma UF' : 'Estados indisponíveis ou carregando...'}</option>
                  {estados.map((estado) => (
                    <option key={estado.id} value={estado.id}>{estado.nome}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            {/* Permitindo a seleção do município somente após carregar os dados da UF. */}
            <Col md={6}>
              <Form.Group controlId="co_municipio_select">
                <Form.Label>Município</Form.Label>
                <Form.Select name="co_municipio" value={form.co_municipio} onChange={handleChange} disabled={!form.co_uf || carregandoMunicipios || municipios.length === 0} required>
                  <option value="">{!form.co_uf ? 'Selecione uma UF primeiro' : carregandoMunicipios ? 'Carregando municípios...' : 'Selecione um município'}</option>
                  {municipios.map((municipio) => (
                    <option key={municipio.id} value={municipio.id}>{municipio.nome}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            {/* Mantendo estes campos somente para leitura, evitando códigos incorretos. */}
            <Col md={4}>
              <Form.Group controlId="sg_uf">
                <Form.Label>Sigla da UF</Form.Label>
                <Form.Control name="sg_uf" value={form.sg_uf} readOnly />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group controlId="co_uf">
                <Form.Label>Código da UF</Form.Label>
                <Form.Control name="co_uf" value={form.co_uf} readOnly />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group controlId="co_municipio">
                <Form.Label>Código do município</Form.Label>
                <Form.Control name="co_municipio" value={form.co_municipio} readOnly />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="qt_mat_bas">
                <Form.Label>Matrículas na educação básica</Form.Label>
                <Form.Control type="number" name="qt_mat_bas" value={form.qt_mat_bas} onChange={handleChange} min="0" required />
              </Form.Group>
            </Col>
          </Row>
          </fieldset>
        </Modal.Body>
        <Modal.Footer>
          <Button type="button" variant="secondary" onClick={onClose} disabled={salvando}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={salvando || !form.co_uf || !form.co_municipio || carregandoMunicipios || Boolean(erroEstados || erroMunicipios) || !municipios.some((item) => String(item.id) === form.co_municipio)}>{salvando ? "Salvando..." : editando ? "Salvar alterações" : "Salvar instituição"}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ModalInstituicao;
