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
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react"

import "./GestaoEditais.css"


type PerguntaFormulario = {
  id: string
  pergunta: string
  tipo: "texto" | "textarea"
  obrigatoria: boolean
}


type Edital = {
  id: number

  codigo: string

  titulo: string
  categoria: string

  resumo: string | null
  conteudo: string

  status: string

  inscricoes_abertas: number

  data_publicacao: string | null
  data_encerramento: string | null

  link_externo: string | null

  formulario: string | null

  criado_por_id: string
  criado_por_nome: string

  criado_em: string
  atualizado_em: string

  total_inscricoes: number
}


type Inscricao = {
  id: number

  edital_id: number

  discord_id: string

  discord_nome: string
  discord_username: string | null

  respostas: string | null

  status: string

  observacoes_admin: string | null

  analisado_por_id: string | null
  analisado_por_nome: string | null

  criado_em: string
  atualizado_em: string
}


function GestaoEditais() {

  const navigate =
    useNavigate()


  /* =========================================
     DADOS
  ========================================= */

  const [
    editais,
    setEditais,
  ] = useState<Edital[]>([])


  const [
    inscricoes,
    setInscricoes,
  ] = useState<Inscricao[]>([])


  const [
    carregando,
    setCarregando,
  ] = useState(true)


  const [
    salvando,
    setSalvando,
  ] = useState(false)


  /* =========================================
     FILTROS
  ========================================= */

  const [
    busca,
    setBusca,
  ] = useState("")


  const [
    filtroStatus,
    setFiltroStatus,
  ] = useState("Todos")


  /* =========================================
     MODAIS
  ========================================= */

  const [
    modalNovo,
    setModalNovo,
  ] = useState(false)


  const [
    modalEditar,
    setModalEditar,
  ] = useState(false)


  const [
    modalInscricoes,
    setModalInscricoes,
  ] = useState(false)


  const [
    modalAnalise,
    setModalAnalise,
  ] = useState(false)


  const [
    editalSelecionado,
    setEditalSelecionado,
  ] = useState<Edital | null>(
    null
  )


  const [
    inscricaoSelecionada,
    setInscricaoSelecionada,
  ] = useState<Inscricao | null>(
    null
  )


  /* =========================================
     FORM EDITAL
  ========================================= */

  const [
    titulo,
    setTitulo,
  ] = useState("")


  const [
    categoria,
    setCategoria,
  ] = useState("Processo Seletivo")


  const [
    resumo,
    setResumo,
  ] = useState("")


  const [
    conteudo,
    setConteudo,
  ] = useState("")


  const [
    status,
    setStatus,
  ] = useState("Rascunho")


  const [
    inscricoesAbertas,
    setInscricoesAbertas,
  ] = useState(false)


  const [
    dataPublicacao,
    setDataPublicacao,
  ] = useState("")


  const [
    dataEncerramento,
    setDataEncerramento,
  ] = useState("")


  const [
    linkExterno,
    setLinkExterno,
  ] = useState("")


  const [
    perguntas,
    setPerguntas,
  ] = useState<PerguntaFormulario[]>(
    []
  )


  /* =========================================
     NOVA PERGUNTA
  ========================================= */

  const [
    novaPergunta,
    setNovaPergunta,
  ] = useState("")


  const [
    novoTipoPergunta,
    setNovoTipoPergunta,
  ] = useState<
    "texto" |
    "textarea"
  >("texto")


  const [
    novaPerguntaObrigatoria,
    setNovaPerguntaObrigatoria,
  ] = useState(true)


  /* =========================================
     ANÁLISE
  ========================================= */

  const [
    statusAnalise,
    setStatusAnalise,
  ] = useState("Em análise")


  const [
    observacaoAnalise,
    setObservacaoAnalise,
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

            cache:
              "no-store",
          }
        )


      if (
        !response.ok
      ) {

        navigate(
          "/login"
        )

        return false
      }


      const data =
        await response.json()


      if (
        data.permissions
          ?.gerenciarEditais !==
        true
      ) {

        navigate(
          "/painel"
        )

        return false
      }


      return true


    } catch (error) {

      console.error(
        "Erro ao validar permissão:",
        error
      )


      navigate(
        "/painel"
      )


      return false

    }

  }


  /* =========================================
     CARREGAR EDITAIS
  ========================================= */

  async function carregarEditais() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/admin/editais`,
          {
            credentials:
              "include",

            cache:
              "no-store",
          }
        )


      if (
        !response.ok
      ) {
        return
      }


      const data =
        await response.json()


      setEditais(
        data
      )


    } catch (error) {

      console.error(
        "Erro ao carregar editais:",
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


        if (
          !permitido
        ) {
          return
        }


        await carregarEditais()


        setCarregando(
          false
        )

      }


      iniciar()

    },
    []
  )


  /* =========================================
     FILTRO
  ========================================= */

  const editaisFiltrados =
    useMemo(
      () => {

        const texto =
          busca
            .trim()
            .toLowerCase()


        return editais.filter(
          (
            edital
          ) => {

            const correspondeBusca =
              !texto ||

              edital.codigo
                .toLowerCase()
                .includes(
                  texto
                ) ||

              edital.titulo
                .toLowerCase()
                .includes(
                  texto
                ) ||

              edital.categoria
                .toLowerCase()
                .includes(
                  texto
                )


            const correspondeStatus =
              filtroStatus ===
                "Todos" ||

              edital.status ===
                filtroStatus


            return (
              correspondeBusca &&
              correspondeStatus
            )

          }
        )

      },
      [
        editais,
        busca,
        filtroStatus,
      ]
    )


  /* =========================================
     STATUS
  ========================================= */

  function classeStatus(
    valor: string
  ) {

    const normalizado =
      valor
        .toLowerCase()
        .normalize(
          "NFD"
        )
        .replace(
          /[\u0300-\u036f]/g,
          ""
        )
        .replace(
          /\s+/g,
          "-"
        )


    return (
      `gestao-editais-status gestao-editais-status-${normalizado}`
    )

  }


  function classeInscricao(
    valor: string
  ) {

    const normalizado =
      valor
        .toLowerCase()
        .normalize(
          "NFD"
        )
        .replace(
          /[\u0300-\u036f]/g,
          ""
        )
        .replace(
          /\s+/g,
          "-"
        )


    return (
      `gestao-editais-inscricao-status gestao-editais-inscricao-${normalizado}`
    )

  }


  /* =========================================
     FORMATAR DATA
  ========================================= */

  function formatarData(
    valor: string | null
  ) {

    if (
      !valor
    ) {
      return "-"
    }


    const data =
      new Date(
        valor.includes("T")
          ? valor
          : `${valor.replace(
              " ",
              "T"
            )}Z`
      )


    if (
      Number.isNaN(
        data.getTime()
      )
    ) {
      return valor
    }


    return data.toLocaleString(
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
     LIMPAR FORM
  ========================================= */

  function limparFormulario() {

    setTitulo("")

    setCategoria(
      "Processo Seletivo"
    )

    setResumo("")

    setConteudo("")

    setStatus(
      "Rascunho"
    )

    setInscricoesAbertas(
      false
    )

    setDataPublicacao("")

    setDataEncerramento("")

    setLinkExterno("")

    setPerguntas([])

    setNovaPergunta("")

    setNovoTipoPergunta(
      "texto"
    )

    setNovaPerguntaObrigatoria(
      true
    )

  }


  /* =========================================
     ADICIONAR PERGUNTA
  ========================================= */

  function adicionarPergunta() {

    if (
      !novaPergunta.trim()
    ) {

      alert(
        "Digite a pergunta."
      )

      return
    }


    const nova:
      PerguntaFormulario = {

        id:
          `pergunta-${Date.now()}-${Math.round(
            Math.random() *
            100000
          )}`,

        pergunta:
          novaPergunta.trim(),

        tipo:
          novoTipoPergunta,

        obrigatoria:
          novaPerguntaObrigatoria,

      }


    setPerguntas(
      (
        anteriores
      ) => [

        ...anteriores,

        nova,

      ]
    )


    setNovaPergunta("")

    setNovoTipoPergunta(
      "texto"
    )

    setNovaPerguntaObrigatoria(
      true
    )

  }


  /* =========================================
     REMOVER PERGUNTA
  ========================================= */

  function removerPergunta(
    id: string
  ) {

    setPerguntas(
      (
        anteriores
      ) =>
        anteriores.filter(
          (
            pergunta
          ) =>
            pergunta.id !==
            id
        )
    )

  }


  /* =========================================
     CRIAR EDITAL
  ========================================= */

  async function cadastrarEdital() {

    if (
      !titulo.trim()
    ) {

      alert(
        "Informe o título do edital."
      )

      return
    }


    if (
      !conteudo.trim()
    ) {

      alert(
        "Informe o conteúdo do edital."
      )

      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/admin/editais`,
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

                titulo:
                  titulo.trim(),

                categoria,

                resumo:
                  resumo.trim(),

                conteudo:
                  conteudo.trim(),

                status,

                inscricoes_abertas:
                  inscricoesAbertas,

                data_publicacao:
                  dataPublicacao ||
                  null,

                data_encerramento:
                  dataEncerramento ||
                  null,

                link_externo:
                  linkExterno.trim(),

                formulario:
                  perguntas,

              }),
          }
        )


      const data =
        await response.json()


      if (
        !response.ok
      ) {

        alert(
          data.message ||
          "Não foi possível cadastrar o edital."
        )

        return
      }


      await carregarEditais()


      setModalNovo(
        false
      )


      limparFormulario()


    } catch (error) {

      console.error(
        error
      )


      alert(
        "Erro ao cadastrar edital."
      )


    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     ABRIR EDIÇÃO
  ========================================= */

  function abrirEdicao(
    edital: Edital
  ) {

    setEditalSelecionado(
      edital
    )


    setTitulo(
      edital.titulo
    )


    setCategoria(
      edital.categoria
    )


    setResumo(
      edital.resumo ||
      ""
    )


    setConteudo(
      edital.conteudo
    )


    setStatus(
      edital.status
    )


    setInscricoesAbertas(
      Number(
        edital.inscricoes_abertas
      ) === 1
    )


    setDataPublicacao(
      edital.data_publicacao
        ? edital.data_publicacao.slice(
            0,
            16
          )
        : ""
    )


    setDataEncerramento(
      edital.data_encerramento
        ? edital.data_encerramento.slice(
            0,
            16
          )
        : ""
    )


    setLinkExterno(
      edital.link_externo ||
      ""
    )


    try {

      const formulario =
        edital.formulario
          ? JSON.parse(
              edital.formulario
            )
          : []


      setPerguntas(
        Array.isArray(
          formulario
        )
          ? formulario
          : []
      )

    } catch {

      setPerguntas(
        []
      )

    }


    setModalEditar(
      true
    )

  }


  /* =========================================
     EDITAR
  ========================================= */

  async function salvarEdicao() {

    if (
      !editalSelecionado
    ) {
      return
    }


    if (
      !titulo.trim() ||
      !conteudo.trim()
    ) {

      alert(
        "Título e conteúdo são obrigatórios."
      )

      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/admin/editais/${editalSelecionado.id}`,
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

                titulo:
                  titulo.trim(),

                categoria,

                resumo:
                  resumo.trim(),

                conteudo:
                  conteudo.trim(),

                status,

                inscricoes_abertas:
                  inscricoesAbertas,

                data_publicacao:
                  dataPublicacao ||
                  null,

                data_encerramento:
                  dataEncerramento ||
                  null,

                link_externo:
                  linkExterno.trim(),

                formulario:
                  perguntas,

              }),
          }
        )


      const data =
        await response.json()


      if (
        !response.ok
      ) {

        alert(
          data.message ||
          "Não foi possível atualizar o edital."
        )

        return
      }


      await carregarEditais()


      setModalEditar(
        false
      )


      setEditalSelecionado(
        null
      )


      limparFormulario()


    } catch (error) {

      console.error(
        error
      )


      alert(
        "Erro ao atualizar edital."
      )


    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     INSCRIÇÕES
  ========================================= */

  async function carregarInscricoes(
    edital: Edital
  ) {

    try {

      setEditalSelecionado(
        edital
      )


      const response =
        await fetch(
          `${API_URL}/api/admin/editais/${edital.id}/inscricoes`,
          {
            credentials:
              "include",

            cache:
              "no-store",
          }
        )


      if (
        !response.ok
      ) {
        return
      }


      const data =
        await response.json()


      setInscricoes(
        data
      )


      setModalInscricoes(
        true
      )


    } catch (error) {

      console.error(
        "Erro ao carregar inscrições:",
        error
      )

    }

  }


  /* =========================================
     RESPOSTAS
  ========================================= */

  function obterRespostas(
    inscricao: Inscricao | null
  ) {

    if (
      !inscricao?.respostas
    ) {
      return {}
    }


    try {

      return JSON.parse(
        inscricao.respostas
      )

    } catch {

      return {}

    }

  }


  /* =========================================
     ABRIR ANÁLISE
  ========================================= */

  function abrirAnalise(
    inscricao: Inscricao
  ) {

    setInscricaoSelecionada(
      inscricao
    )


    setStatusAnalise(
      inscricao.status ===
        "Pendente"
        ? "Em análise"
        : inscricao.status
    )


    setObservacaoAnalise(
      inscricao.observacoes_admin ||
      ""
    )


    setModalAnalise(
      true
    )

  }


  /* =========================================
     SALVAR ANÁLISE
  ========================================= */

  async function salvarAnalise() {

    if (
      !inscricaoSelecionada ||
      !editalSelecionado
    ) {
      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/admin/editais/inscricoes/${inscricaoSelecionada.id}`,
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

                status:
                  statusAnalise,

                observacoes:
                  observacaoAnalise.trim(),

              }),
          }
        )


      const data =
        await response.json()


      if (
        !response.ok
      ) {

        alert(
          data.message ||
          "Não foi possível analisar a inscrição."
        )

        return
      }


      await carregarInscricoes(
        editalSelecionado
      )


      setModalAnalise(
        false
      )


      setInscricaoSelecionada(
        null
      )


    } catch (error) {

      console.error(
        error
      )


      alert(
        "Erro ao analisar inscrição."
      )


    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     EXCLUIR
  ========================================= */

  async function excluirEdital(
  edital: Edital
) {

  const confirmar =
    window.confirm(
      `Deseja realmente excluir o edital "${edital.titulo}"?\n\nTodas as inscrições vinculadas a ele também serão removidas.`
    )


  if (
    !confirmar
  ) {
    return
  }


  try {

    const response =
      await fetch(
        `${API_URL}/api/admin/editais/${edital.id}`,
        {
          method:
            "DELETE",

          credentials:
            "include",
        }
      )


    const data =
      await response.json()


    if (
      !response.ok
    ) {

      alert(
        data.message ||
        "Não foi possível excluir o edital."
      )

      return
    }


    await carregarEditais()


    if (
      editalSelecionado?.id ===
      edital.id
    ) {

      setEditalSelecionado(
        null
      )

      setModalEditar(
        false
      )

      setModalInscricoes(
        false
      )

    }


  } catch (error) {

    console.error(
      "Erro ao excluir edital:",
      error
    )


    alert(
      "Erro ao excluir edital."
    )

  }

}


  /* =========================================
     LOADING
  ========================================= */

  if (
    carregando
  ) {

    return (

      <main className="gestao-editais-loading">

        Carregando Gestão de Editais...

      </main>

    )

  }


  const respostasSelecionadas =
    obterRespostas(
      inscricaoSelecionada
    )


  return (

    <main className="gestao-editais-page">


      <Link
        to="/painel"
        className="gestao-editais-back"
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      <div className="gestao-editais-container">


        {/* =================================
            HEADER
        ================================= */}

        <header className="gestao-editais-header">

          <div>

            <span>
              ADMINISTRAÇÃO
            </span>


            <h1>
              Gestão de Editais
            </h1>


            <p>
              Crie, publique e acompanhe
              editais e inscrições da corporação.
            </p>

          </div>


          <button
            type="button"
            className="gestao-editais-new"
            onClick={() => {

              limparFormulario()

              setModalNovo(
                true
              )

            }}
          >

            <Plus
              size={18}
            />

            Novo edital

          </button>

        </header>


        {/* =================================
            RESUMO
        ================================= */}

        <section className="gestao-editais-summary">


          <article>

            <div>

              <FileText
                size={22}
              />

            </div>


            <strong>
              {
                editais.length
              }
            </strong>


            <span>
              Editais cadastrados
            </span>

          </article>


          <article>

            <div>

              <CheckCircle2
                size={22}
              />

            </div>


            <strong>

              {
                editais.filter(
                  (
                    edital
                  ) =>
                    edital.status ===
                    "Publicado"
                ).length
              }

            </strong>


            <span>
              Publicados
            </span>

          </article>


          <article>

            <div>

              <Users
                size={22}
              />

            </div>


            <strong>

              {
                editais.reduce(
                  (
                    total,
                    edital
                  ) =>
                    total +
                    Number(
                      edital.total_inscricoes ||
                      0
                    ),
                  0
                )
              }

            </strong>


            <span>
              Inscrições recebidas
            </span>

          </article>


          <article>

            <div>

              <XCircle
                size={22}
              />

            </div>


            <strong>

              {
                editais.filter(
                  (
                    edital
                  ) =>
                    edital.status ===
                    "Encerrado"
                ).length
              }

            </strong>


            <span>
              Encerrados
            </span>

          </article>

        </section>


        {/* =================================
            LISTAGEM
        ================================= */}

        <section className="gestao-editais-panel">


          <div className="gestao-editais-panel-header">


            <div>

              <h2>
                Editais cadastrados
              </h2>


              <p>

                {
                  editaisFiltrados.length
                }{" "}

                edital(is) encontrado(s)

              </p>

            </div>


            <div className="gestao-editais-filters">


              <div className="gestao-editais-search">

                <Search
                  size={17}
                />


                <input
                  type="text"
                  value={
                    busca
                  }
                  onChange={(
                    event
                  ) =>
                    setBusca(
                      event.target.value
                    )
                  }
                  placeholder="Buscar título, código..."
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
                  Todos
                </option>

                <option value="Rascunho">
                  Rascunhos
                </option>

                <option value="Publicado">
                  Publicados
                </option>

                <option value="Encerrado">
                  Encerrados
                </option>

                <option value="Arquivado">
                  Arquivados
                </option>

              </select>

            </div>

          </div>


          {
            editaisFiltrados.length ===
            0 ? (

              <div className="gestao-editais-empty">

                <FileText
                  size={31}
                />

                <strong>
                  Nenhum edital encontrado
                </strong>

              </div>

            ) : (

              <div className="gestao-editais-table-wrapper">


                <table className="gestao-editais-table">


                  <thead>

                    <tr>

                      <th>
                        Edital
                      </th>

                      <th>
                        Categoria
                      </th>

                      <th>
                        Inscrições
                      </th>

                      <th>
                        Status
                      </th>

                      <th>
                        Prazo
                      </th>

                      <th>
                        Ações
                      </th>

                    </tr>

                  </thead>


                  <tbody>


                    {
                      editaisFiltrados.map(
                        (
                          edital
                        ) => (

                          <tr
                            key={
                              edital.id
                            }
                          >


                            <td>

                              <strong>
                                {
                                  edital.codigo
                                }
                              </strong>


                              <span className="gestao-editais-table-sub">

                                {
                                  edital.titulo
                                }

                              </span>

                            </td>


                            <td>

                              {
                                edital.categoria
                              }

                            </td>


                            <td>

                              <strong>

                                {
                                  edital.total_inscricoes ||
                                  0
                                }

                              </strong>

                            </td>


                            <td>

                              <span
                                className={
                                  classeStatus(
                                    edital.status
                                  )
                                }
                              >

                                {
                                  edital.status
                                }

                              </span>

                            </td>


                            <td>

                              {
                                formatarData(
                                  edital.data_encerramento
                                )
                              }

                            </td>


                            <td>


                              <div className="gestao-editais-actions">


                                <button
                                  type="button"
                                  onClick={() =>
                                    carregarInscricoes(
                                      edital
                                    )
                                  }
                                >

                                  <Eye
                                    size={15}
                                  />

                                  Inscritos

                                </button>


                                <button
                                  type="button"
                                  onClick={() =>
                                    abrirEdicao(
                                      edital
                                    )
                                  }
                                >

                                  <Edit3
                                    size={15}
                                  />

                                  Editar

                                </button>


                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() =>
                                    excluirEdital(
                                      edital
                                    )
                                  }
                                >

                                  <Trash2
                                    size={15}
                                  />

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
          NOVO / EDITAR
      ===================================== */}

      {
        (
          modalNovo ||
          modalEditar
        ) && (

          <div className="gestao-editais-modal-overlay">


            <div className="gestao-editais-modal">


              <button
                type="button"
                className="gestao-editais-modal-close"
                onClick={() => {

                  setModalNovo(
                    false
                  )

                  setModalEditar(
                    false
                  )

                }}
              >

                <X
                  size={19}
                />

              </button>


              <span className="gestao-editais-modal-label">

                {
                  modalEditar
                    ? "EDITAR EDITAL"
                    : "NOVO EDITAL"
                }

              </span>


              <h2>

                {
                  modalEditar &&
                  editalSelecionado
                    ? editalSelecionado.codigo
                    : "Cadastrar edital"
                }

              </h2>


              <div className="gestao-editais-form-grid">


                <label>

                  <span>
                    Título *
                  </span>


                  <input
                    type="text"
                    value={
                      titulo
                    }
                    onChange={(
                      event
                    ) =>
                      setTitulo(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label>

                  <span>
                    Categoria
                  </span>


                  <select
                    value={
                      categoria
                    }
                    onChange={(
                      event
                    ) =>
                      setCategoria(
                        event.target.value
                      )
                    }
                  >

                    <option value="Processo Seletivo">
                      Processo Seletivo
                    </option>

                    <option value="Curso">
                      Curso
                    </option>

                    <option value="Convocação">
                      Convocação
                    </option>

                    <option value="Comunicado">
                      Comunicado
                    </option>

                    <option value="Processo Interno">
                      Processo Interno
                    </option>

                  </select>

                </label>

              </div>


              <label className="gestao-editais-full-field">

                <span>
                  Resumo
                </span>


                <textarea
                  rows={3}
                  value={
                    resumo
                  }
                  onChange={(
                    event
                  ) =>
                    setResumo(
                      event.target.value
                    )
                  }
                />

              </label>


              <label className="gestao-editais-full-field">

                <span>
                  Conteúdo do edital *
                </span>


                <textarea
                  rows={10}
                  value={
                    conteudo
                  }
                  onChange={(
                    event
                  ) =>
                    setConteudo(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="gestao-editais-form-grid">


                <label>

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

                    <option value="Rascunho">
                      Rascunho
                    </option>

                    <option value="Publicado">
                      Publicado
                    </option>

                    <option value="Encerrado">
                      Encerrado
                    </option>

                    <option value="Arquivado">
                      Arquivado
                    </option>

                  </select>

                </label>


                <label className="gestao-editais-checkbox-field">

                  <span>
                    Inscrições
                  </span>


                  <div>

                    <input
                      type="checkbox"
                      checked={
                        inscricoesAbertas
                      }
                      onChange={(
                        event
                      ) =>
                        setInscricoesAbertas(
                          event.target.checked
                        )
                      }
                    />

                    <span>
                      Permitir inscrições
                    </span>

                  </div>

                </label>

              </div>


              <div className="gestao-editais-form-grid">


                <label>

                  <span>
                    Publicação
                  </span>


                  <input
                    type="datetime-local"
                    value={
                      dataPublicacao
                    }
                    onChange={(
                      event
                    ) =>
                      setDataPublicacao(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label>

                  <span>
                    Encerramento
                  </span>


                  <input
                    type="datetime-local"
                    value={
                      dataEncerramento
                    }
                    onChange={(
                      event
                    ) =>
                      setDataEncerramento(
                        event.target.value
                      )
                    }
                  />

                </label>

              </div>


              <label className="gestao-editais-full-field">

                <span>
                  Link externo
                </span>


                <input
                  type="url"
                  value={
                    linkExterno
                  }
                  onChange={(
                    event
                  ) =>
                    setLinkExterno(
                      event.target.value
                    )
                  }
                  placeholder="https://..."
                />

              </label>


              {/* =================================
                  FORMULÁRIO
              ================================= */}

              <div className="gestao-editais-form-builder">


                <div className="gestao-editais-form-builder-header">

                  <div>

                    <h3>
                      Formulário de inscrição
                    </h3>


                    <p>
                      Adicione as perguntas
                      que o candidato deverá responder.
                    </p>

                  </div>

                </div>


                {
                  perguntas.length >
                  0 && (

                    <div className="gestao-editais-questions">


                      {
                        perguntas.map(
                          (
                            pergunta,
                            indice
                          ) => (

                            <div
                              className="gestao-editais-question"
                              key={
                                pergunta.id
                              }
                            >


                              <div>

                                <span>

                                  {
                                    indice +
                                    1
                                  }.

                                </span>


                                <div>

                                  <strong>
                                    {
                                      pergunta.pergunta
                                    }
                                  </strong>


                                  <small>

                                    {
                                      pergunta.tipo ===
                                      "textarea"
                                        ? "Resposta longa"
                                        : "Resposta curta"
                                    }

                                    {
                                      pergunta.obrigatoria
                                        ? " • Obrigatória"
                                        : " • Opcional"
                                    }

                                  </small>

                                </div>

                              </div>


                              <button
                                type="button"
                                onClick={() =>
                                  removerPergunta(
                                    pergunta.id
                                  )
                                }
                              >

                                <Trash2
                                  size={14}
                                />

                              </button>

                            </div>

                          )
                        )
                      }

                    </div>

                  )
                }


                <div className="gestao-editais-add-question">


                  <input
                    type="text"
                    value={
                      novaPergunta
                    }
                    onChange={(
                      event
                    ) =>
                      setNovaPergunta(
                        event.target.value
                      )
                    }
                    placeholder="Digite uma pergunta..."
                  />


                  <select
                    value={
                      novoTipoPergunta
                    }
                    onChange={(
                      event
                    ) =>
                      setNovoTipoPergunta(
                        event.target.value as
                          | "texto"
                          | "textarea"
                      )
                    }
                  >

                    <option value="texto">
                      Resposta curta
                    </option>

                    <option value="textarea">
                      Resposta longa
                    </option>

                  </select>


                  <label>

                    <input
                      type="checkbox"
                      checked={
                        novaPerguntaObrigatoria
                      }
                      onChange={(
                        event
                      ) =>
                        setNovaPerguntaObrigatoria(
                          event.target.checked
                        )
                      }
                    />

                    Obrigatória

                  </label>


                  <button
                    type="button"
                    onClick={
                      adicionarPergunta
                    }
                  >

                    <Plus
                      size={15}
                    />

                    Adicionar

                  </button>

                </div>

              </div>


              <div className="gestao-editais-modal-actions">


                <button
                  type="button"
                  className="secondary"
                  onClick={() => {

                    setModalNovo(
                      false
                    )

                    setModalEditar(
                      false
                    )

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
                    modalEditar
                      ? salvarEdicao
                      : cadastrarEdital
                  }
                >

                  {
                    salvando
                      ? "Salvando..."
                      : modalEditar
                        ? "Salvar alterações"
                        : "Cadastrar edital"
                  }

                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          INSCRIÇÕES
      ===================================== */}

      {
        modalInscricoes &&
        editalSelecionado && (

          <div className="gestao-editais-modal-overlay">


            <div className="gestao-editais-modal gestao-editais-inscricoes-modal">


              <button
                type="button"
                className="gestao-editais-modal-close"
                onClick={() =>
                  setModalInscricoes(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="gestao-editais-modal-label">

                INSCRIÇÕES

              </span>


              <h2>

                {
                  editalSelecionado.codigo
                }

              </h2>


              <p className="gestao-editais-modal-description">

                {
                  editalSelecionado.titulo
                }

              </p>


              {
                inscricoes.length ===
                0 ? (

                  <div className="gestao-editais-empty-inscricoes">

                    <Users
                      size={29}
                    />

                    <strong>
                      Nenhuma inscrição recebida
                    </strong>

                  </div>

                ) : (

                  <div className="gestao-editais-inscricoes-list">


                    {
                      inscricoes.map(
                        (
                          inscricao
                        ) => (

                          <div
                            className="gestao-editais-inscricao"
                            key={
                              inscricao.id
                            }
                          >


                            <div className="gestao-editais-inscricao-user">


                              <strong>

                                {
                                  inscricao.discord_nome
                                }

                              </strong>


                              <span>

                                @
                                {
                                  inscricao.discord_username ||
                                  "sem usuário"
                                }

                              </span>

                            </div>


                            <span
                              className={
                                classeInscricao(
                                  inscricao.status
                                )
                              }
                            >

                              {
                                inscricao.status
                              }

                            </span>


                            <span className="gestao-editais-inscricao-date">

                              {
                                formatarData(
                                  inscricao.criado_em
                                )
                              }

                            </span>


                            <button
                              type="button"
                              onClick={() =>
                                abrirAnalise(
                                  inscricao
                                )
                              }
                            >

                              <UserCheck
                                size={15}
                              />

                              Analisar

                            </button>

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
          ANÁLISE DA INSCRIÇÃO
      ===================================== */}

      {
        modalAnalise &&
        inscricaoSelecionada && (

          <div className="gestao-editais-modal-overlay gestao-editais-modal-overlay-front">


            <div className="gestao-editais-modal gestao-editais-analysis-modal">


              <button
                type="button"
                className="gestao-editais-modal-close"
                onClick={() =>
                  setModalAnalise(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="gestao-editais-modal-label">

                ANÁLISE DE CANDIDATO

              </span>


              <h2>

                {
                  inscricaoSelecionada.discord_nome
                }

              </h2>


              <p className="gestao-editais-modal-description">

                @
                {
                  inscricaoSelecionada.discord_username ||
                  "sem usuário"
                }

              </p>


              <div className="gestao-editais-responses">


                <h3>
                  Respostas
                </h3>


                {
                  Object.keys(
                    respostasSelecionadas
                  ).length ===
                  0 ? (

                    <div className="gestao-editais-no-responses">

                      Nenhuma resposta adicional.

                    </div>

                  ) : (

                    Object.entries(
                      respostasSelecionadas
                    ).map(
                      (
                        [
                          chave,
                          resposta,
                        ],
                        indice
                      ) => (

                        <div
                          className="gestao-editais-response"
                          key={
                            chave
                          }
                        >

                          <span>
                            Resposta{" "}
                            {
                              indice +
                              1
                            }
                          </span>


                          <p>
                            {
                              String(
                                resposta
                              )
                            }
                          </p>

                        </div>

                      )
                    )

                  )
                }

              </div>


              <label className="gestao-editais-full-field">

                <span>
                  Situação
                </span>


                <select
                  value={
                    statusAnalise
                  }
                  onChange={(
                    event
                  ) =>
                    setStatusAnalise(
                      event.target.value
                    )
                  }
                >

                  <option value="Pendente">
                    Pendente
                  </option>

                  <option value="Em análise">
                    Em análise
                  </option>

                  <option value="Aprovado">
                    Aprovado
                  </option>

                  <option value="Reprovado">
                    Reprovado
                  </option>

                </select>

              </label>


              <label className="gestao-editais-full-field">

                <span>
                  Observação da administração
                </span>


                <textarea
                  rows={4}
                  value={
                    observacaoAnalise
                  }
                  onChange={(
                    event
                  ) =>
                    setObservacaoAnalise(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="gestao-editais-analysis-buttons">


                <button
                  type="button"
                  className="approved"
                  onClick={() =>
                    setStatusAnalise(
                      "Aprovado"
                    )
                  }
                >

                  <CheckCircle2
                    size={15}
                  />

                  Aprovar

                </button>


                <button
                  type="button"
                  className="rejected"
                  onClick={() =>
                    setStatusAnalise(
                      "Reprovado"
                    )
                  }
                >

                  <XCircle
                    size={15}
                  />

                  Reprovar

                </button>

              </div>


              <div className="gestao-editais-modal-actions">


                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalAnalise(
                      false
                    )
                  }
                >

                  Cancelar

                </button>


                <button
                  type="button"
                  className="primary"
                  onClick={
                    salvarAnalise
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Salvando..."
                      : "Salvar análise"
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


export default GestaoEditais