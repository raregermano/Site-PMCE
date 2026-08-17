import API_URL from "../config/api"
import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  Link,
  useNavigate,
} from "react-router-dom"

import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  GraduationCap,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react"

import "./GestaoCursos.css"


type Curso = {
  id: number

  codigo: string

  nome: string
  sigla: string | null

  descricao: string | null

  carga_horaria: number | null

  responsavel_id: string | null
  responsavel_nome: string | null

  status: string

  participantes: number

  criado_em: string
  atualizado_em: string
}


type Participante = {
  id: number

  curso_id: number

  policial_id: string
  policial_qra: string | null
  policial_rg: string | null

  situacao: string

  observacoes: string | null

  concluido_em: string | null

  criado_em: string
  atualizado_em: string
}


type Policial = {
  id: number

  discord_id: string

  qra: string | null
  rg: string | null

  patente: string | null
  subdivisao: string | null

  situacao: string

  usuario?: {
    discordId: string
    nome: string
    username: string
    avatar: string | null
  }
}


function GestaoCursos() {
  const navigate =
    useNavigate()

  const [
    cursos,
    setCursos,
  ] = useState<Curso[]>([])

  const [
    efetivo,
    setEfetivo,
  ] = useState<Policial[]>([])

  const [
    participantes,
    setParticipantes,
  ] = useState<Participante[]>([])

  const [
    carregando,
    setCarregando,
  ] = useState(true)

  const [
    busca,
    setBusca,
  ] = useState("")

  const [
    filtroStatus,
    setFiltroStatus,
  ] = useState("Todos")

  const [
    modalNovo,
    setModalNovo,
  ] = useState(false)

  const [
    modalEditar,
    setModalEditar,
  ] = useState(false)

  const [
    modalParticipantes,
    setModalParticipantes,
  ] = useState(false)

  const [
    modalAdicionarParticipante,
    setModalAdicionarParticipante,
  ] = useState(false)

  const [
    cursoSelecionado,
    setCursoSelecionado,
  ] = useState<Curso | null>(
    null
  )

  const [
    participanteSelecionado,
    setParticipanteSelecionado,
  ] = useState<Participante | null>(
    null
  )

  const [
    salvando,
    setSalvando,
  ] = useState(false)


  /* =========================================
     FORM CURSO
  ========================================= */

  const [
    nome,
    setNome,
  ] = useState("")

  const [
    sigla,
    setSigla,
  ] = useState("")

  const [
    descricao,
    setDescricao,
  ] = useState("")

  const [
    cargaHoraria,
    setCargaHoraria,
  ] = useState("")

  const [
    status,
    setStatus,
  ] = useState("Disponível")


  /* =========================================
     FORM PARTICIPANTE
  ========================================= */

  const [
    policialId,
    setPolicialId,
  ] = useState("")

  const [
    situacaoParticipante,
    setSituacaoParticipante,
  ] = useState("Matriculado")

  const [
    observacaoParticipante,
    setObservacaoParticipante,
  ] = useState("")


  /* =========================================
     PERMISSÃO
  ========================================= */

  async function validarPermissao() {
    try {
      const response =
        await fetch(
          `${API_URL}/auth/me`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        navigate("/login")
        return false
      }

      const data =
        await response.json()

      if (
        data.permissions
          ?.gerenciarCursos !== true
      ) {
        navigate("/painel")
        return false
      }

      return true

    } catch (error) {
      console.error(
        "Erro ao validar permissão:",
        error
      )

      navigate("/painel")

      return false
    }
  }


  /* =========================================
     LISTAR CURSOS
  ========================================= */

  async function carregarCursos() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/admin/cursos`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        return
      }

      const data =
        await response.json()

      setCursos(data)

    } catch (error) {
      console.error(
        "Erro ao carregar cursos:",
        error
      )
    }
  }


  /* =========================================
     EFETIVO
  ========================================= */

  async function carregarEfetivo() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/efetivo`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        return
      }

      const data =
        await response.json()

      setEfetivo(data)

    } catch (error) {
      console.error(
        "Erro ao carregar efetivo:",
        error
      )
    }
  }


  /* =========================================
     INICIAR
  ========================================= */

  useEffect(
    () => {
      async function iniciar() {
        const permitido =
          await validarPermissao()

        if (!permitido) {
          return
        }

        await Promise.all([
          carregarCursos(),
          carregarEfetivo(),
        ])

        setCarregando(false)
      }

      iniciar()
    },
    []
  )


  /* =========================================
     FILTROS
  ========================================= */

  const cursosFiltrados =
    useMemo(
      () => {
        const texto =
          busca
            .trim()
            .toLowerCase()

        return cursos.filter(
          (curso) => {
            const combinaBusca =
              !texto ||

              curso.codigo
                .toLowerCase()
                .includes(texto) ||

              curso.nome
                .toLowerCase()
                .includes(texto) ||

              curso.sigla
                ?.toLowerCase()
                .includes(texto)

            const combinaStatus =
              filtroStatus ===
                "Todos" ||

              curso.status ===
                filtroStatus

            return (
              combinaBusca &&
              combinaStatus
            )
          }
        )
      },
      [
        busca,
        filtroStatus,
        cursos,
      ]
    )


  /* =========================================
     STATUS
  ========================================= */

  function classeStatus(
    valor: string
  ) {
    const classe =
      valor
        .toLowerCase()
        .normalize("NFD")
        .replace(
          /[\u0300-\u036f]/g,
          ""
        )
        .replace(
          /\s+/g,
          "-"
        )

    return `gestao-cursos-status gestao-cursos-status-${classe}`
  }


  function classeSituacao(
    valor: string
  ) {
    const classe =
      valor
        .toLowerCase()
        .normalize("NFD")
        .replace(
          /[\u0300-\u036f]/g,
          ""
        )
        .replace(
          /\s+/g,
          "-"
        )

    return `gestao-cursos-situacao gestao-cursos-situacao-${classe}`
  }


  /* =========================================
     LIMPAR CURSO
  ========================================= */

  function limparFormularioCurso() {
    setNome("")
    setSigla("")
    setDescricao("")
    setCargaHoraria("")
    setStatus("Disponível")
  }


  /* =========================================
     NOVO CURSO
  ========================================= */

  async function cadastrarCurso() {
    if (!nome.trim()) {
      alert(
        "Informe o nome do curso."
      )
      return
    }

    try {
      setSalvando(true)

      const response =
        await fetch(
          `${API_URL}/api/admin/cursos`,
          {
            method:
              "POST",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                nome:
                  nome.trim(),

                sigla:
                  sigla.trim(),

                descricao:
                  descricao.trim(),

                carga_horaria:
                  cargaHoraria
                    ? Number(
                        cargaHoraria
                      )
                    : null,

                status,
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível cadastrar o curso."
        )
        return
      }

      await carregarCursos()

      setModalNovo(false)

      limparFormularioCurso()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao cadastrar curso."
      )

    } finally {
      setSalvando(false)
    }
  }


  /* =========================================
     ABRIR EDIÇÃO
  ========================================= */

  function abrirEditar(
    curso: Curso
  ) {
    setCursoSelecionado(
      curso
    )

    setNome(
      curso.nome
    )

    setSigla(
      curso.sigla || ""
    )

    setDescricao(
      curso.descricao || ""
    )

    setCargaHoraria(
      curso.carga_horaria
        ? String(
            curso.carga_horaria
          )
        : ""
    )

    setStatus(
      curso.status
    )

    setModalEditar(true)
  }


  /* =========================================
     EDITAR CURSO
  ========================================= */

  async function salvarEdicaoCurso() {
    if (!cursoSelecionado) {
      return
    }

    if (!nome.trim()) {
      alert(
        "Informe o nome do curso."
      )
      return
    }

    try {
      setSalvando(true)

      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${cursoSelecionado.id}`,
          {
            method:
              "PUT",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                nome:
                  nome.trim(),

                sigla:
                  sigla.trim(),

                descricao:
                  descricao.trim(),

                carga_horaria:
                  cargaHoraria
                    ? Number(
                        cargaHoraria
                      )
                    : null,

                status,
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível editar o curso."
        )
        return
      }

      await carregarCursos()

      setModalEditar(false)

      setCursoSelecionado(null)

      limparFormularioCurso()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao editar curso."
      )

    } finally {
      setSalvando(false)
    }
  }


  /* =========================================
     EXCLUIR
  ========================================= */

  async function excluirCurso(
    curso: Curso
  ) {
    const confirmar =
      window.confirm(
        `Excluir o curso "${curso.nome}"?\n\nTodos os participantes vinculados também serão removidos.`
      )

    if (!confirmar) {
      return
    }

    try {
      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${curso.id}`,
          {
            method:
              "DELETE",

            credentials:
              "include",
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível excluir o curso."
        )
        return
      }

      await carregarCursos()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao excluir curso."
      )
    }
  }


  /* =========================================
     PARTICIPANTES
  ========================================= */

  async function carregarParticipantes(
    cursoId: number
  ) {
    try {
      const response =
        await fetch(
          `${API_URL}/api/cursos/${cursoId}/policiais`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        return
      }

      const data =
        await response.json()

      setParticipantes(data)

    } catch (error) {
      console.error(
        "Erro ao carregar participantes:",
        error
      )
    }
  }


  async function abrirParticipantes(
    curso: Curso
  ) {
    setCursoSelecionado(
      curso
    )

    await carregarParticipantes(
      curso.id
    )

    setModalParticipantes(
      true
    )
  }


  /* =========================================
     LIMPAR PARTICIPANTE
  ========================================= */

  function limparFormularioParticipante() {
    setPolicialId("")
    setSituacaoParticipante(
      "Matriculado"
    )
    setObservacaoParticipante("")
    setParticipanteSelecionado(null)
  }


  /* =========================================
     ADICIONAR PARTICIPANTE
  ========================================= */

  async function adicionarParticipante() {
    if (!cursoSelecionado) {
      return
    }

    if (!policialId) {
      alert(
        "Selecione o policial."
      )
      return
    }

    try {
      setSalvando(true)

      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${cursoSelecionado.id}/policiais`,
          {
            method:
              "POST",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                policial_id:
                  policialId,

                situacao:
                  situacaoParticipante,

                observacoes:
                  observacaoParticipante
                    .trim(),
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível adicionar o participante."
        )
        return
      }

      await carregarParticipantes(
        cursoSelecionado.id
      )

      await carregarCursos()

      setModalAdicionarParticipante(
        false
      )

      limparFormularioParticipante()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao adicionar participante."
      )

    } finally {
      setSalvando(false)
    }
  }


  /* =========================================
     ABRIR EDIÇÃO PARTICIPANTE
  ========================================= */

  function editarParticipante(
    participante: Participante
  ) {
    setParticipanteSelecionado(
      participante
    )

    setPolicialId(
      participante.policial_id
    )

    setSituacaoParticipante(
      participante.situacao
    )

    setObservacaoParticipante(
      participante.observacoes ||
        ""
    )

    setModalAdicionarParticipante(
      true
    )
  }


  /* =========================================
     SALVAR PARTICIPANTE
  ========================================= */

  async function salvarParticipante() {
    if (
      !cursoSelecionado ||
      !participanteSelecionado
    ) {
      return
    }

    try {
      setSalvando(true)

      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${cursoSelecionado.id}/policiais/${participanteSelecionado.policial_id}`,
          {
            method:
              "PATCH",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                situacao:
                  situacaoParticipante,

                observacoes:
                  observacaoParticipante
                    .trim(),
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível atualizar o participante."
        )
        return
      }

      await carregarParticipantes(
        cursoSelecionado.id
      )

      setModalAdicionarParticipante(
        false
      )

      limparFormularioParticipante()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao atualizar participante."
      )

    } finally {
      setSalvando(false)
    }
  }


  /* =========================================
     REMOVER PARTICIPANTE
  ========================================= */

  async function removerParticipante(
    participante: Participante
  ) {
    if (!cursoSelecionado) {
      return
    }

    const confirmar =
      window.confirm(
        `Remover ${
          participante.policial_qra ||
          "este policial"
        } do curso?`
      )

    if (!confirmar) {
      return
    }

    try {
      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${cursoSelecionado.id}/policiais/${participante.policial_id}`,
          {
            method:
              "DELETE",

            credentials:
              "include",
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível remover o participante."
        )
        return
      }

      await carregarParticipantes(
        cursoSelecionado.id
      )

      await carregarCursos()

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao remover participante."
      )
    }
  }


  if (carregando) {
    return (
      <main className="gestao-cursos-loading">
        Carregando Gestão de Cursos...
      </main>
    )
  }


  return (
    <main className="gestao-cursos-page">

      <Link
        to="/painel"
        className="gestao-cursos-back"
      >
        <ArrowLeft size={17} />

        Voltar ao painel
      </Link>


      <div className="gestao-cursos-container">

        {/* =====================================
            HEADER
        ===================================== */}

        <header className="gestao-cursos-header">

          <div>
            <span>
              ADMINISTRAÇÃO
            </span>

            <h1>
              Gestão de Cursos
            </h1>

            <p>
              Cadastre, edite e gerencie
              cursos e qualificações
              do efetivo.
            </p>
          </div>


          <button
            type="button"
            className="gestao-cursos-new"
            onClick={() => {
              limparFormularioCurso()
              setModalNovo(true)
            }}
          >
            <Plus size={18} />

            Novo curso
          </button>

        </header>


        {/* =====================================
            RESUMO
        ===================================== */}

        <section className="gestao-cursos-summary">

          <article>
            <div>
              <BookOpen size={22} />
            </div>

            <strong>
              {cursos.length}
            </strong>

            <span>
              Cursos cadastrados
            </span>
          </article>


          <article>
            <div>
              <GraduationCap size={22} />
            </div>

            <strong>
              {
                cursos.filter(
                  (curso) =>
                    curso.status ===
                    "Disponível"
                ).length
              }
            </strong>

            <span>
              Disponíveis
            </span>
          </article>


          <article>
            <div>
              <Users size={22} />
            </div>

            <strong>
              {
                cursos.reduce(
                  (
                    total,
                    curso
                  ) =>
                    total +
                    Number(
                      curso.participantes ||
                        0
                    ),
                  0
                )
              }
            </strong>

            <span>
              Vínculos em cursos
            </span>
          </article>


          <article>
            <div>
              <CheckCircle2 size={22} />
            </div>

            <strong>
              {
                cursos.filter(
                  (curso) =>
                    curso.status ===
                    "Encerrado"
                ).length
              }
            </strong>

            <span>
              Cursos encerrados
            </span>
          </article>

        </section>


        {/* =====================================
            PAINEL
        ===================================== */}

        <section className="gestao-cursos-panel">

          <div className="gestao-cursos-panel-header">

            <div>
              <h2>
                Cursos cadastrados
              </h2>

              <p>
                {
                  cursosFiltrados.length
                }{" "}
                curso(s) encontrado(s)
              </p>
            </div>


            <div className="gestao-cursos-filters">

              <div className="gestao-cursos-search">

                <Search size={17} />

                <input
                  value={busca}
                  onChange={(
                    event
                  ) =>
                    setBusca(
                      event.target.value
                    )
                  }
                  placeholder="Buscar nome, sigla ou código..."
                />

              </div>


              <select
                value={
                  filtroStatus
                }
                onChange={(
                  event
                ) =>
                  setFiltroStatus(
                    event.target.value
                  )
                }
              >
                <option value="Todos">
                  Todos os status
                </option>

                <option value="Disponível">
                  Disponíveis
                </option>

                <option value="Em andamento">
                  Em andamento
                </option>

                <option value="Encerrado">
                  Encerrados
                </option>
              </select>

            </div>

          </div>


          {
            cursosFiltrados.length ===
            0 ? (

              <div className="gestao-cursos-empty">

                <BookOpen size={30} />

                <strong>
                  Nenhum curso encontrado
                </strong>

              </div>

            ) : (

              <div className="gestao-cursos-table-wrapper">

                <table className="gestao-cursos-table">

                  <thead>
                    <tr>
                      <th>
                        Curso
                      </th>

                      <th>
                        Código
                      </th>

                      <th>
                        Carga horária
                      </th>

                      <th>
                        Participantes
                      </th>

                      <th>
                        Status
                      </th>

                      <th>
                        Ações
                      </th>
                    </tr>
                  </thead>


                  <tbody>

                    {
                      cursosFiltrados.map(
                        (
                          curso
                        ) => (

                          <tr
                            key={
                              curso.id
                            }
                          >

                            <td>
                              <strong>
                                {
                                  curso.sigla
                                    ? `${curso.sigla} — ${curso.nome}`
                                    : curso.nome
                                }
                              </strong>

                              <span className="gestao-cursos-table-sub">
                                {
                                  curso.descricao ||
                                  "Sem descrição"
                                }
                              </span>
                            </td>


                            <td>
                              <strong className="gestao-cursos-code">
                                {
                                  curso.codigo
                                }
                              </strong>
                            </td>


                            <td>
                              {
                                curso.carga_horaria
                                  ? `${curso.carga_horaria}h`
                                  : "Não definida"
                              }
                            </td>


                            <td>
                              {
                                curso.participantes ||
                                0
                              }
                            </td>


                            <td>
                              <span
                                className={
                                  classeStatus(
                                    curso.status
                                  )
                                }
                              >
                                {
                                  curso.status
                                }
                              </span>
                            </td>


                            <td>

                              <div className="gestao-cursos-actions">

                                <button
                                  type="button"
                                  onClick={() =>
                                    abrirParticipantes(
                                      curso
                                    )
                                  }
                                >
                                  <Eye size={15} />

                                  Participantes
                                </button>


                                <button
                                  type="button"
                                  onClick={() =>
                                    abrirEditar(
                                      curso
                                    )
                                  }
                                >
                                  <Edit3 size={15} />

                                  Editar
                                </button>


                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() =>
                                    excluirCurso(
                                      curso
                                    )
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>

                              </div>

                            </td>

                          </tr>

                        )
                      )
                    }

                  </tbody>

                </table>

              </div>

            )
          }

        </section>

      </div>


      {/* =====================================
          NOVO CURSO
      ===================================== */}

      {
        modalNovo && (

          <div className="gestao-cursos-modal-overlay">

            <div className="gestao-cursos-modal">

              <button
                type="button"
                className="gestao-cursos-modal-close"
                onClick={() =>
                  setModalNovo(
                    false
                  )
                }
              >
                <X size={19} />
              </button>


              <span className="gestao-cursos-modal-label">
                GESTÃO DE CURSOS
              </span>

              <h2>
                Novo curso
              </h2>


              <div className="gestao-cursos-form-grid">

                <label>
                  <span>
                    Nome *
                  </span>

                  <input
                    value={nome}
                    onChange={(
                      event
                    ) =>
                      setNome(
                        event.target.value
                      )
                    }
                  />
                </label>


                <label>
                  <span>
                    Sigla
                  </span>

                  <input
                    value={sigla}
                    onChange={(
                      event
                    ) =>
                      setSigla(
                        event.target.value
                      )
                    }
                  />
                </label>

              </div>


              <div className="gestao-cursos-form-grid">

                <label>
                  <span>
                    Carga horária
                  </span>

                  <input
                    type="number"
                    min="1"
                    value={
                      cargaHoraria
                    }
                    onChange={(
                      event
                    ) =>
                      setCargaHoraria(
                        event.target.value
                      )
                    }
                  />
                </label>


                <label>
                  <span>
                    Status
                  </span>

                  <select
                    value={status}
                    onChange={(
                      event
                    ) =>
                      setStatus(
                        event.target.value
                      )
                    }
                  >
                    <option value="Disponível">
                      Disponível
                    </option>

                    <option value="Em andamento">
                      Em andamento
                    </option>

                    <option value="Encerrado">
                      Encerrado
                    </option>
                  </select>
                </label>

              </div>


              <label className="gestao-cursos-full-field">

                <span>
                  Descrição
                </span>

                <textarea
                  rows={5}
                  value={
                    descricao
                  }
                  onChange={(
                    event
                  ) =>
                    setDescricao(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="gestao-cursos-modal-actions">

                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalNovo(
                      false
                    )
                  }
                >
                  Cancelar
                </button>


                <button
                  type="button"
                  className="primary"
                  disabled={
                    salvando
                  }
                  onClick={
                    cadastrarCurso
                  }
                >
                  {
                    salvando
                      ? "Cadastrando..."
                      : "Cadastrar curso"
                  }
                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          EDITAR CURSO
      ===================================== */}

      {
        modalEditar &&
        cursoSelecionado && (

          <div className="gestao-cursos-modal-overlay">

            <div className="gestao-cursos-modal">

              <button
                type="button"
                className="gestao-cursos-modal-close"
                onClick={() =>
                  setModalEditar(
                    false
                  )
                }
              >
                <X size={19} />
              </button>


              <span className="gestao-cursos-modal-label">
                EDITAR CURSO
              </span>

              <h2>
                {
                  cursoSelecionado.codigo
                }
              </h2>


              <div className="gestao-cursos-form-grid">

                <label>
                  <span>
                    Nome *
                  </span>

                  <input
                    value={nome}
                    onChange={(
                      event
                    ) =>
                      setNome(
                        event.target.value
                      )
                    }
                  />
                </label>


                <label>
                  <span>
                    Sigla
                  </span>

                  <input
                    value={sigla}
                    onChange={(
                      event
                    ) =>
                      setSigla(
                        event.target.value
                      )
                    }
                  />
                </label>

              </div>


              <div className="gestao-cursos-form-grid">

                <label>
                  <span>
                    Carga horária
                  </span>

                  <input
                    type="number"
                    value={
                      cargaHoraria
                    }
                    onChange={(
                      event
                    ) =>
                      setCargaHoraria(
                        event.target.value
                      )
                    }
                  />
                </label>


                <label>
                  <span>
                    Status
                  </span>

                  <select
                    value={status}
                    onChange={(
                      event
                    ) =>
                      setStatus(
                        event.target.value
                      )
                    }
                  >
                    <option value="Disponível">
                      Disponível
                    </option>

                    <option value="Em andamento">
                      Em andamento
                    </option>

                    <option value="Encerrado">
                      Encerrado
                    </option>
                  </select>
                </label>

              </div>


              <label className="gestao-cursos-full-field">

                <span>
                  Descrição
                </span>

                <textarea
                  rows={5}
                  value={
                    descricao
                  }
                  onChange={(
                    event
                  ) =>
                    setDescricao(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="gestao-cursos-modal-actions">

                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalEditar(
                      false
                    )
                  }
                >
                  Cancelar
                </button>


                <button
                  type="button"
                  className="primary"
                  disabled={
                    salvando
                  }
                  onClick={
                    salvarEdicaoCurso
                  }
                >
                  {
                    salvando
                      ? "Salvando..."
                      : "Salvar alterações"
                  }
                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          PARTICIPANTES
      ===================================== */}

      {
        modalParticipantes &&
        cursoSelecionado && (

          <div className="gestao-cursos-modal-overlay">

            <div className="gestao-cursos-modal gestao-cursos-participants-modal">

              <button
                type="button"
                className="gestao-cursos-modal-close"
                onClick={() =>
                  setModalParticipantes(
                    false
                  )
                }
              >
                <X size={19} />
              </button>


              <span className="gestao-cursos-modal-label">
                PARTICIPANTES
              </span>

              <h2>
                {
                  cursoSelecionado.sigla ||
                  cursoSelecionado.nome
                }
              </h2>


              <div className="gestao-cursos-participants-header">

                <span>
                  {
                    participantes.length
                  }{" "}
                  participante(s)
                </span>


                <button
                  type="button"
                  onClick={() => {
                    limparFormularioParticipante()

                    setModalAdicionarParticipante(
                      true
                    )
                  }}
                >
                  <UserPlus size={16} />

                  Adicionar policial
                </button>

              </div>


              {
                participantes.length ===
                0 ? (

                  <div className="gestao-cursos-empty-participants">

                    Nenhum participante cadastrado.

                  </div>

                ) : (

                  <div className="gestao-cursos-participants-list">

                    {
                      participantes.map(
                        (
                          participante
                        ) => (

                          <div
                            className="gestao-cursos-participant"
                            key={
                              participante.id
                            }
                          >

                            <div>

                              <strong>
                                {
                                  participante.policial_qra ||
                                  "QRA não definido"
                                }
                              </strong>

                              <span>
                                RG{" "}
                                {
                                  participante.policial_rg ||
                                  "N/D"
                                }
                              </span>

                            </div>


                            <span
                              className={
                                classeSituacao(
                                  participante.situacao
                                )
                              }
                            >
                              {
                                participante.situacao
                              }
                            </span>


                            <div className="gestao-cursos-participant-actions">

                              <button
                                type="button"
                                onClick={() =>
                                  editarParticipante(
                                    participante
                                  )
                                }
                              >
                                <Edit3 size={14} />
                              </button>


                              <button
                                type="button"
                                className="danger"
                                onClick={() =>
                                  removerParticipante(
                                    participante
                                  )
                                }
                              >
                                <Trash2 size={14} />
                              </button>

                            </div>

                          </div>

                        )
                      )
                    }

                  </div>

                )
              }

            </div>

          </div>

        )
      }


      {/* =====================================
          ADICIONAR / EDITAR PARTICIPANTE
      ===================================== */}

      {
        modalAdicionarParticipante &&
        cursoSelecionado && (

          <div className="gestao-cursos-modal-overlay gestao-cursos-modal-overlay-front">

            <div className="gestao-cursos-modal gestao-cursos-small-modal">

              <button
                type="button"
                className="gestao-cursos-modal-close"
                onClick={() => {
                  setModalAdicionarParticipante(
                    false
                  )

                  limparFormularioParticipante()
                }}
              >
                <X size={19} />
              </button>


              <span className="gestao-cursos-modal-label">

                {
                  participanteSelecionado
                    ? "EDITAR PARTICIPANTE"
                    : "ADICIONAR PARTICIPANTE"
                }

              </span>


              <h2>

                {
                  participanteSelecionado
                    ? participanteSelecionado.policial_qra
                    : "Vincular policial"
                }

              </h2>


              {
                !participanteSelecionado && (

                  <label className="gestao-cursos-full-field">

                    <span>
                      Policial *
                    </span>

                    <select
                      value={
                        policialId
                      }
                      onChange={(
                        event
                      ) =>
                        setPolicialId(
                          event.target.value
                        )
                      }
                    >
                      <option value="">
                        Selecione
                      </option>

                      {
                        efetivo.map(
                          (
                            policial
                          ) => (

                            <option
                              key={
                                policial.discord_id
                              }
                              value={
                                policial.discord_id
                              }
                            >
                              {
                                policial.qra ||
                                policial.usuario
                                  ?.nome ||
                                "QRA não definido"
                              }

                              {" — RG "}

                              {
                                policial.rg ||
                                "N/D"
                              }
                            </option>

                          )
                        )
                      }

                    </select>

                  </label>

                )
              }


              <label className="gestao-cursos-full-field">

                <span>
                  Situação
                </span>

                <select
                  value={
                    situacaoParticipante
                  }
                  onChange={(
                    event
                  ) =>
                    setSituacaoParticipante(
                      event.target.value
                    )
                  }
                >
                  <option value="Matriculado">
                    Matriculado
                  </option>

                  <option value="Concluído">
                    Concluído
                  </option>

                  <option value="Reprovado">
                    Reprovado
                  </option>
                </select>

              </label>


              <label className="gestao-cursos-full-field">

                <span>
                  Observações
                </span>

                <textarea
                  rows={4}
                  value={
                    observacaoParticipante
                  }
                  onChange={(
                    event
                  ) =>
                    setObservacaoParticipante(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="gestao-cursos-modal-actions">

                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setModalAdicionarParticipante(
                      false
                    )

                    limparFormularioParticipante()
                  }}
                >
                  Cancelar
                </button>


                <button
                  type="button"
                  className="primary"
                  disabled={
                    salvando
                  }
                  onClick={
                    participanteSelecionado
                      ? salvarParticipante
                      : adicionarParticipante
                  }
                >
                  {
                    salvando
                      ? "Salvando..."
                      : participanteSelecionado
                        ? "Salvar alterações"
                        : "Adicionar policial"
                  }
                </button>

              </div>

            </div>

          </div>

        )
      }

    </main>
  )
}


export default GestaoCursos