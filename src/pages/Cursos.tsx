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
  Clock3,
  Eye,
  GraduationCap,
  Plus,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react"

import "./Cursos.css"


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

  criado_em: string
  atualizado_em: string
}


type MeuCurso = {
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

  codigo: string
  nome: string
  sigla: string | null
  descricao: string | null
  carga_horaria: number | null
  curso_status: string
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


function Cursos() {
  const navigate =
    useNavigate()

  const [
    cursos,
    setCursos,
  ] = useState<Curso[]>([])

  const [
    meusCursos,
    setMeusCursos,
  ] = useState<MeuCurso[]>([])

  const [
    efetivo,
    setEfetivo,
  ] = useState<Policial[]>([])

  const [
    carregando,
    setCarregando,
  ] = useState(true)

  const [
    podeGerenciar,
    setPodeGerenciar,
  ] = useState(false)

  const [
    busca,
    setBusca,
  ] = useState("")

  const [
    filtroStatus,
    setFiltroStatus,
  ] = useState("Todos")

  const [
    aba,
    setAba,
  ] = useState<
    "todos" | "meus"
  >("todos")

  const [
    modalNovo,
    setModalNovo,
  ] = useState(false)

  const [
    detalhes,
    setDetalhes,
  ] = useState<Curso | null>(
    null
  )

  const [
    participantes,
    setParticipantes,
  ] = useState<Participante[]>([])

  const [
    carregandoParticipantes,
    setCarregandoParticipantes,
  ] = useState(false)

  const [
    modalParticipante,
    setModalParticipante,
  ] = useState(false)

  const [
    salvando,
    setSalvando,
  ] = useState(false)


  /* =========================================
     NOVO CURSO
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
     PARTICIPANTE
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
     AUTH
  ========================================= */

  async function carregarAuth() {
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
        return
      }

      const data =
        await response.json()

      const permitido =
        data.permissions
          ?.gerenciarCursos === true

      setPodeGerenciar(
        permitido
      )

      if (permitido) {
        await carregarEfetivo()
      }

    } catch (error) {
      console.error(
        "Erro ao carregar autenticação:",
        error
      )
    }
  }


  /* =========================================
     CURSOS
  ========================================= */

  async function carregarCursos() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/cursos`,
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

      setCursos(
        data
      )

    } catch (error) {
      console.error(
        "Erro ao carregar cursos:",
        error
      )
    }
  }


  /* =========================================
     MEUS CURSOS
  ========================================= */

  async function carregarMeusCursos() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/cursos/meus`,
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

      setMeusCursos(
        data
      )

    } catch (error) {
      console.error(
        "Erro ao carregar meus cursos:",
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
          `${API_URL}/api/admin//cursos/efetivo`,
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

      setEfetivo(
        data
      )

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
        await Promise.all([
          carregarAuth(),
          carregarCursos(),
          carregarMeusCursos(),
        ])

        setCarregando(
          false
        )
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

              curso.nome
                .toLowerCase()
                .includes(texto) ||

              curso.codigo
                .toLowerCase()
                .includes(texto) ||

              curso.sigla
                ?.toLowerCase()
                .includes(texto) ||

              curso.descricao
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
     RESUMO
  ========================================= */

  const disponiveis =
    cursos.filter(
      (item) =>
        item.status ===
        "Disponível"
    ).length

  const emAndamento =
    cursos.filter(
      (item) =>
        item.status ===
        "Em andamento"
    ).length

  const concluidos =
    meusCursos.filter(
      (item) =>
        item.situacao ===
        "Concluído"
    ).length


  /* =========================================
     FORMATAR DATA
  ========================================= */

  function formatarData(
    data: string | null
  ) {
    if (!data) {
      return "-"
    }

    const valor =
      data.includes("T")
        ? data
        : `${data.replace(
            " ",
            "T"
          )}Z`

    const date =
      new Date(valor)

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return data
    }

    return date.toLocaleString(
      "pt-BR",
      {
        day:
          "2-digit",

        month:
          "2-digit",

        year:
          "numeric",

        hour:
          "2-digit",

        minute:
          "2-digit",
      }
    )
  }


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

    return `cursos-status cursos-status-${classe}`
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

    return `cursos-situacao cursos-situacao-${classe}`
  }


  /* =========================================
     PARTICIPANTES
  ========================================= */

  async function carregarParticipantes(
    cursoId: number
  ) {
    try {
      setCarregandoParticipantes(
        true
      )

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

      setParticipantes(
        data
      )

    } catch (error) {
      console.error(
        "Erro ao carregar participantes:",
        error
      )

    } finally {
      setCarregandoParticipantes(
        false
      )
    }
  }


  async function abrirDetalhes(
    curso: Curso
  ) {
    setDetalhes(
      curso
    )

    await carregarParticipantes(
      curso.id
    )
  }


  /* =========================================
     NOVO CURSO
  ========================================= */

  function limparNovoCurso() {
    setNome("")
    setSigla("")
    setDescricao("")
    setCargaHoraria("")
    setStatus("Disponível")
  }


  async function cadastrarCurso() {
    if (!nome.trim()) {
      alert(
        "Informe o nome do curso."
      )

      return
    }

    try {
      setSalvando(
        true
      )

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

      setModalNovo(
        false
      )

      limparNovoCurso()

    } catch (error) {
      console.error(
        error
      )

      alert(
        "Erro ao cadastrar curso."
      )

    } finally {
      setSalvando(
        false
      )
    }
  }


  /* =========================================
     VINCULAR PARTICIPANTE
  ========================================= */

  function limparParticipante() {
    setPolicialId("")
    setSituacaoParticipante(
      "Matriculado"
    )
    setObservacaoParticipante("")
  }


  async function salvarParticipante() {
    if (
      !detalhes
    ) {
      return
    }

    if (
      !policialId
    ) {
      alert(
        "Selecione o policial."
      )

      return
    }

    try {
      setSalvando(
        true
      )

      const response =
        await fetch(
          `${API_URL}/api/admin/cursos/${detalhes.id}/policiais`,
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
            "Não foi possível vincular o policial."
        )

        return
      }

      await carregarParticipantes(
        detalhes.id
      )

      await carregarMeusCursos()

      setModalParticipante(
        false
      )

      limparParticipante()

    } catch (error) {
      console.error(
        error
      )

      alert(
        "Erro ao atualizar participante."
      )

    } finally {
      setSalvando(
        false
      )
    }
  }


  if (
    carregando
  ) {
    return (
      <main className="cursos-loading">
        Carregando cursos...
      </main>
    )
  }


  return (
    <main className="cursos-page">

      <Link
        to="/painel"
        className="cursos-back"
      >
        <ArrowLeft
          size={17}
        />

        Voltar ao painel
      </Link>


      <div className="cursos-container">

        {/* =====================================
            HEADER
        ===================================== */}

        <header className="cursos-header">

          <div>
            <span>
              CORPORAÇÃO
            </span>

            <h1>
              Cursos
            </h1>

            <p>
              Consulte cursos,
              qualificações e histórico
              de formação do efetivo.
            </p>
          </div>


          {
            podeGerenciar && (

              <button
                type="button"
                className="cursos-new"
                onClick={() =>
                  setModalNovo(
                    true
                  )
                }
              >
                <Plus
                  size={18}
                />

                Novo curso
              </button>

            )
          }

        </header>


        {/* =====================================
            RESUMO
        ===================================== */}

        <section className="cursos-summary">

          <article className="cursos-summary-card">

            <div className="cursos-summary-icon">
              <BookOpen
                size={23}
              />
            </div>

            <div>
              <strong>
                {
                  cursos.length
                }
              </strong>

              <span>
                Cursos cadastrados
              </span>
            </div>

          </article>


          <article className="cursos-summary-card">

            <div className="cursos-summary-icon">
              <GraduationCap
                size={23}
              />
            </div>

            <div>
              <strong>
                {
                  disponiveis
                }
              </strong>

              <span>
                Disponíveis
              </span>
            </div>

          </article>


          <article className="cursos-summary-card">

            <div className="cursos-summary-icon">
              <Clock3
                size={23}
              />
            </div>

            <div>
              <strong>
                {
                  emAndamento
                }
              </strong>

              <span>
                Em andamento
              </span>
            </div>

          </article>


          <article className="cursos-summary-card">

            <div className="cursos-summary-icon">
              <CheckCircle2
                size={23}
              />
            </div>

            <div>
              <strong>
                {
                  concluidos
                }
              </strong>

              <span>
                Meus concluídos
              </span>
            </div>

          </article>

        </section>


        {/* =====================================
            ABAS
        ===================================== */}

        <div className="cursos-tabs">

          <button
            type="button"
            className={
              aba === "todos"
                ? "active"
                : ""
            }
            onClick={() =>
              setAba(
                "todos"
              )
            }
          >
            Todos os cursos
          </button>


          <button
            type="button"
            className={
              aba === "meus"
                ? "active"
                : ""
            }
            onClick={() =>
              setAba(
                "meus"
              )
            }
          >
            Meus cursos
          </button>

        </div>


        {/* =====================================
            TODOS OS CURSOS
        ===================================== */}

        {
          aba === "todos" && (

            <section className="cursos-panel">

              <div className="cursos-panel-header">

                <div>
                  <h2>
                    Catálogo de cursos
                  </h2>

                  <p>
                    {
                      cursosFiltrados.length
                    }{" "}
                    curso(s) encontrado(s)
                  </p>
                </div>


                <div className="cursos-filters">

                  <div className="cursos-search">

                    <Search
                      size={17}
                    />

                    <input
                      type="text"
                      value={busca}
                      onChange={(
                        event
                      ) =>
                        setBusca(
                          event.target.value
                        )
                      }
                      placeholder="Buscar nome, sigla, código..."
                    />

                  </div>


                  <select
                    className="cursos-select"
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
                      Todos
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
                cursosFiltrados.length === 0 ? (

                  <div className="cursos-empty">

                    <BookOpen
                      size={31}
                    />

                    <strong>
                      Nenhum curso encontrado
                    </strong>

                    <p>
                      Os cursos cadastrados
                      aparecerão aqui.
                    </p>

                  </div>

                ) : (

                  <div className="cursos-grid">

                    {
                      cursosFiltrados.map(
                        (
                          curso
                        ) => (

                          <article
                            className="cursos-card"
                            key={
                              curso.id
                            }
                          >

                            <div className="cursos-card-top">

                              <div className="cursos-card-icon">
                                <GraduationCap
                                  size={22}
                                />
                              </div>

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

                            </div>


                            <span className="cursos-code">
                              {
                                curso.codigo
                              }
                            </span>


                            <h3>
                              {
                                curso.sigla
                                  ? `${curso.sigla} — ${curso.nome}`
                                  : curso.nome
                              }
                            </h3>


                            <p className="cursos-description">
                              {
                                curso.descricao ||
                                "Nenhuma descrição cadastrada."
                              }
                            </p>


                            <div className="cursos-card-info">

                              <div>
                                <span>
                                  Carga horária
                                </span>

                                <strong>
                                  {
                                    curso.carga_horaria
                                      ? `${curso.carga_horaria}h`
                                      : "Não definida"
                                  }
                                </strong>
                              </div>


                              <div>
                                <span>
                                  Responsável
                                </span>

                                <strong>
                                  {
                                    curso.responsavel_nome ||
                                    "Não informado"
                                  }
                                </strong>
                              </div>

                            </div>


                            <div className="cursos-card-footer">

                              <span>
                                {
                                  formatarData(
                                    curso.criado_em
                                  )
                                }
                              </span>


                              <button
                                type="button"
                                onClick={() =>
                                  abrirDetalhes(
                                    curso
                                  )
                                }
                              >
                                <Eye
                                  size={15}
                                />

                                Detalhes
                              </button>

                            </div>

                          </article>

                        )
                      )
                    }

                  </div>

                )
              }

            </section>

          )
        }


        {/* =====================================
            MEUS CURSOS
        ===================================== */}

        {
          aba === "meus" && (

            <section className="cursos-panel">

              <div className="cursos-panel-header">

                <div>
                  <h2>
                    Meus cursos
                  </h2>

                  <p>
                    Cursos vinculados
                    ao seu efetivo.
                  </p>
                </div>

              </div>


              {
                meusCursos.length === 0 ? (

                  <div className="cursos-empty">

                    <GraduationCap
                      size={31}
                    />

                    <strong>
                      Nenhum curso vinculado
                    </strong>

                    <p>
                      Seus cursos e
                      qualificações aparecerão
                      nesta área.
                    </p>

                  </div>

                ) : (

                  <div className="cursos-my-list">

                    {
                      meusCursos.map(
                        (
                          item
                        ) => (

                          <article
                            className="cursos-my-card"
                            key={
                              item.id
                            }
                          >

                            <div className="cursos-my-icon">

                              <GraduationCap
                                size={21}
                              />

                            </div>


                            <div className="cursos-my-content">

                              <div className="cursos-my-top">

                                <div>

                                  <span>
                                    {
                                      item.codigo
                                    }
                                  </span>

                                  <h3>
                                    {
                                      item.sigla
                                        ? `${item.sigla} — ${item.nome}`
                                        : item.nome
                                    }
                                  </h3>

                                </div>


                                <span
                                  className={
                                    classeSituacao(
                                      item.situacao
                                    )
                                  }
                                >
                                  {
                                    item.situacao
                                  }
                                </span>

                              </div>


                              <p>
                                {
                                  item.descricao ||
                                  "Nenhuma descrição cadastrada."
                                }
                              </p>


                              <div className="cursos-my-details">

                                <div>
                                  <span>
                                    Carga horária
                                  </span>

                                  <strong>
                                    {
                                      item.carga_horaria
                                        ? `${item.carga_horaria}h`
                                        : "Não definida"
                                    }
                                  </strong>
                                </div>


                                <div>
                                  <span>
                                    Status do curso
                                  </span>

                                  <strong>
                                    {
                                      item.curso_status
                                    }
                                  </strong>
                                </div>


                                <div>
                                  <span>
                                    Conclusão
                                  </span>

                                  <strong>
                                    {
                                      item.concluido_em
                                        ? formatarData(
                                            item.concluido_em
                                          )
                                        : "—"
                                    }
                                  </strong>
                                </div>

                              </div>


                              {
                                item.observacoes && (

                                  <div className="cursos-my-observation">

                                    <span>
                                      Observações
                                    </span>

                                    <p>
                                      {
                                        item.observacoes
                                      }
                                    </p>

                                  </div>

                                )
                              }

                            </div>

                          </article>

                        )
                      )
                    }

                  </div>

                )
              }

            </section>

          )
        }

      </div>


      {/* =====================================
          NOVO CURSO
      ===================================== */}

      {
        modalNovo &&
        podeGerenciar && (

          <div
            className="cursos-modal-overlay"
            onClick={() =>
              setModalNovo(
                false
              )
            }
          >

            <div
              className="cursos-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="cursos-modal-close"
                onClick={() =>
                  setModalNovo(
                    false
                  )
                }
              >
                <X
                  size={19}
                />
              </button>


              <span className="cursos-modal-label">
                GESTÃO DE CURSOS
              </span>

              <h2>
                Novo curso
              </h2>

              <p className="cursos-modal-description">
                Cadastre uma nova
                qualificação para o efetivo.
              </p>


              <div className="cursos-form-grid">

                <label className="cursos-field">

                  <span>
                    Nome *
                  </span>

                  <input
                    type="text"
                    value={
                      nome
                    }
                    onChange={(
                      event
                    ) =>
                      setNome(
                        event.target.value
                      )
                    }
                    placeholder="Ex: Curso de Operações Táticas"
                  />

                </label>


                <label className="cursos-field">

                  <span>
                    Sigla
                  </span>

                  <input
                    type="text"
                    value={
                      sigla
                    }
                    onChange={(
                      event
                    ) =>
                      setSigla(
                        event.target.value
                      )
                    }
                    placeholder="Ex: COT"
                  />

                </label>

              </div>


              <div className="cursos-form-grid">

                <label className="cursos-field">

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
                    placeholder="Ex: 20"
                  />

                </label>


                <label className="cursos-field">

                  <span>
                    Status
                  </span>

                  <select
                    value={
                      status
                    }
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


              <label className="cursos-field">

                <span>
                  Descrição
                </span>

                <textarea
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
                  rows={5}
                  placeholder="Descreva o objetivo e conteúdo do curso..."
                />

              </label>


              <div className="cursos-modal-actions">

                <button
                  type="button"
                  className="cursos-cancel"
                  onClick={() =>
                    setModalNovo(
                      false
                    )
                  }
                  disabled={
                    salvando
                  }
                >
                  Cancelar
                </button>


                <button
                  type="button"
                  className="cursos-submit"
                  onClick={
                    cadastrarCurso
                  }
                  disabled={
                    salvando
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
          DETALHES
      ===================================== */}

      {
        detalhes && (

          <div
            className="cursos-modal-overlay"
            onClick={() =>
              setDetalhes(
                null
              )
            }
          >

            <div
              className="cursos-modal cursos-details-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="cursos-modal-close"
                onClick={() =>
                  setDetalhes(
                    null
                  )
                }
              >
                <X
                  size={19}
                />
              </button>


              <span className="cursos-modal-label">
                CURSO
              </span>

              <h2>
                {
                  detalhes.sigla
                    ? `${detalhes.sigla} — ${detalhes.nome}`
                    : detalhes.nome
                }
              </h2>


              <div className="cursos-details-grid">

                <div>
                  <span>
                    Código
                  </span>

                  <strong>
                    {
                      detalhes.codigo
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Status
                  </span>

                  <strong
                    className={
                      classeStatus(
                        detalhes.status
                      )
                    }
                  >
                    {
                      detalhes.status
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Carga horária
                  </span>

                  <strong>
                    {
                      detalhes.carga_horaria
                        ? `${detalhes.carga_horaria} horas`
                        : "Não definida"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Responsável
                  </span>

                  <strong>
                    {
                      detalhes.responsavel_nome ||
                      "Não informado"
                    }
                  </strong>
                </div>

              </div>


              <div className="cursos-details-block">

                <span>
                  Descrição
                </span>

                <p>
                  {
                    detalhes.descricao ||
                    "Nenhuma descrição cadastrada."
                  }
                </p>

              </div>


              <div className="cursos-participants-header">

                <div>
                  <h3>
                    Participantes
                  </h3>

                  <span>
                    {
                      participantes.length
                    }{" "}
                    participante(s)
                  </span>
                </div>


                {
                  podeGerenciar && (

                    <button
                      type="button"
                      onClick={() =>
                        setModalParticipante(
                          true
                        )
                      }
                    >
                      <UserPlus
                        size={16}
                      />

                      Adicionar policial
                    </button>

                  )
                }

              </div>


              {
                carregandoParticipantes ? (

                  <div className="cursos-participants-empty">
                    Carregando participantes...
                  </div>

                ) : participantes.length ===
                  0 ? (

                  <div className="cursos-participants-empty">

                    <Users
                      size={26}
                    />

                    Nenhum participante
                    cadastrado.

                  </div>

                ) : (

                  <div className="cursos-participants-list">

                    {
                      participantes.map(
                        (
                          item
                        ) => (

                          <div
                            className="cursos-participant"
                            key={
                              item.id
                            }
                          >

                            <div>

                              <strong>
                                {
                                  item.policial_qra ||
                                  "QRA não definido"
                                }
                              </strong>

                              <span>
                                RG{" "}
                                {
                                  item.policial_rg ||
                                  "N/D"
                                }
                              </span>

                            </div>


                            <span
                              className={
                                classeSituacao(
                                  item.situacao
                                )
                              }
                            >
                              {
                                item.situacao
                              }
                            </span>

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
          ADICIONAR PARTICIPANTE
      ===================================== */}

      {
        modalParticipante &&
        detalhes &&
        podeGerenciar && (

          <div
            className="cursos-modal-overlay cursos-modal-overlay-top"
            onClick={() =>
              setModalParticipante(
                false
              )
            }
          >

            <div
              className="cursos-modal cursos-small-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="cursos-modal-close"
                onClick={() =>
                  setModalParticipante(
                    false
                  )
                }
              >
                <X
                  size={19}
                />
              </button>


              <span className="cursos-modal-label">
                PARTICIPANTE
              </span>

              <h2>
                Vincular policial
              </h2>


              <label className="cursos-field">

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
                          {" "}
                          — RG{" "}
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


              <label className="cursos-field">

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


              <label className="cursos-field">

                <span>
                  Observações
                </span>

                <textarea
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
                  rows={4}
                  placeholder="Observações sobre o participante..."
                />

              </label>


              <div className="cursos-modal-actions">

                <button
                  type="button"
                  className="cursos-cancel"
                  onClick={() =>
                    setModalParticipante(
                      false
                    )
                  }
                  disabled={
                    salvando
                  }
                >
                  Cancelar
                </button>


                <button
                  type="button"
                  className="cursos-submit"
                  onClick={
                    salvarParticipante
                  }
                  disabled={
                    salvando
                  }
                >
                  {
                    salvando
                      ? "Salvando..."
                      : "Salvar participante"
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


export default Cursos