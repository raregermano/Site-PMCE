import API_URL from "../config/api"
import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  useNavigate,
} from "react-router-dom"

import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Search,
  Send,
  X,
} from "lucide-react"

import "./Editais.css"


/* =========================================
   TIPOS
========================================= */

type PerguntaFormulario = {
  id?: string
  pergunta: string
  tipo?: "texto" | "textarea"
  obrigatoria?: boolean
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

  codigo: string
  titulo: string
  categoria: string

  edital_status: string
}


function Editais() {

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
    minhasInscricoes,
    setMinhasInscricoes,
  ] = useState<Inscricao[]>([])


  const [
    loading,
    setLoading,
  ] = useState(true)


  /* =========================================
     FILTROS
  ========================================= */

  const [
    busca,
    setBusca,
  ] = useState("")


  const [
    filtroCategoria,
    setFiltroCategoria,
  ] = useState("Todas")


  const [
    aba,
    setAba,
  ] = useState<
    "editais" |
    "inscricoes"
  >("editais")


  /* =========================================
     MODAIS
  ========================================= */

  const [
    editalSelecionado,
    setEditalSelecionado,
  ] = useState<Edital | null>(
    null
  )


  const [
    modalInscricao,
    setModalInscricao,
  ] = useState(false)


  const [
    enviando,
    setEnviando,
  ] = useState(false)


  /* =========================================
     FORMULÁRIO
  ========================================= */

  const [
    respostas,
    setRespostas,
  ] = useState<Record<
    string,
    string
  >>({})


  /* =========================================
     CARREGAR EDITAIS
  ========================================= */

  async function carregarEditais() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/editais`,
          {
            credentials:
              "include",

            cache:
              "no-store",
          }
        )


      if (
        response.status === 401
      ) {

        navigate(
          "/login"
        )

        return
      }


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
     MINHAS INSCRIÇÕES
  ========================================= */

  async function carregarMinhasInscricoes() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/editais/minhas-inscricoes`,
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


      setMinhasInscricoes(
        data
      )


    } catch (error) {

      console.error(
        "Erro ao carregar inscrições:",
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
          carregarEditais(),
          carregarMinhasInscricoes(),
        ])


        setLoading(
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
                ) ||

              edital.resumo
                ?.toLowerCase()
                .includes(
                  texto
                )


            const correspondeCategoria =
              filtroCategoria ===
                "Todas" ||

              edital.categoria ===
                filtroCategoria


            return (
              correspondeBusca &&
              correspondeCategoria
            )

          }
        )

      },
      [
        editais,
        busca,
        filtroCategoria,
      ]
    )


  /* =========================================
     CATEGORIAS
  ========================================= */

  const categorias =
    useMemo(
      () => {

        return Array.from(
          new Set(
            editais.map(
              (
                edital
              ) =>
                edital.categoria
            )
          )
        )

      },
      [
        editais,
      ]
    )


  /* =========================================
     FORMATAR DATA
  ========================================= */

  function formatarData(
    valor: string | null
  ) {

    if (
      !valor
    ) {
      return "Não definida"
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


    return data.toLocaleDateString(
      "pt-BR",
      {
        day:
          "2-digit",

        month:
          "2-digit",

        year:
          "numeric",
      }
    )

  }


  /* =========================================
     STATUS
  ========================================= */

  function classeStatus(
    status: string
  ) {

    const normalizado =
      status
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
      `editais-status editais-status-${normalizado}`
    )

  }


  function classeInscricao(
    status: string
  ) {

    const normalizado =
      status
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
      `editais-inscricao-status editais-inscricao-${normalizado}`
    )

  }


  /* =========================================
     FORMULÁRIO DO EDITAL
  ========================================= */

  function obterFormulario(
    edital: Edital | null
  ): PerguntaFormulario[] {

    if (
      !edital?.formulario
    ) {
      return []
    }


    try {

      const parsed =
        JSON.parse(
          edital.formulario
        )


      if (
        Array.isArray(
          parsed
        )
      ) {

        return parsed

      }


      return []

    } catch {

      return []

    }

  }


  /* =========================================
     VERIFICAR SE JÁ SE INSCREVEU
  ========================================= */

  function jaInscrito(
    editalId: number
  ) {

    return minhasInscricoes.some(
      (
        inscricao
      ) =>
        inscricao.edital_id ===
        editalId
    )

  }


  /* =========================================
     VERIFICAR INSCRIÇÕES
  ========================================= */

  function inscricaoDisponivel(
    edital: Edital
  ) {

    if (
      edital.status !==
      "Publicado"
    ) {
      return false
    }


    if (
      Number(
        edital.inscricoes_abertas
      ) !== 1
    ) {
      return false
    }


    if (
      edital.data_encerramento
    ) {

      const encerramento =
        new Date(
          edital.data_encerramento
        )


      if (
        new Date() >
        encerramento
      ) {
        return false
      }

    }


    return true

  }


  /* =========================================
     ABRIR INSCRIÇÃO
  ========================================= */

  function abrirInscricao() {

    if (
      !editalSelecionado
    ) {
      return
    }


    if (
      jaInscrito(
        editalSelecionado.id
      )
    ) {

      alert(
        "Você já realizou sua inscrição neste edital."
      )

      return
    }


    setRespostas(
      {}
    )


    setModalInscricao(
      true
    )

  }


  /* =========================================
     ALTERAR RESPOSTA
  ========================================= */

  function alterarResposta(
    chave: string,
    valor: string
  ) {

    setRespostas(
      (
        anterior
      ) => ({

        ...anterior,

        [chave]:
          valor,

      })
    )

  }


  /* =========================================
     ENVIAR INSCRIÇÃO
  ========================================= */

  async function enviarInscricao() {

    if (
      !editalSelecionado
    ) {
      return
    }


    const formulario =
      obterFormulario(
        editalSelecionado
      )


    for (
      let indice = 0;
      indice <
      formulario.length;
      indice++
    ) {

      const pergunta =
        formulario[
          indice
        ]


      const chave =
        pergunta.id ||
        String(
          indice
        )


      if (
        pergunta.obrigatoria &&
        !respostas[
          chave
        ]?.trim()
      ) {

        alert(
          `Responda: ${pergunta.pergunta}`
        )

        return
      }

    }


    try {

      setEnviando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/editais/${editalSelecionado.id}/inscricoes`,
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
                respostas,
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
          "Não foi possível realizar a inscrição."
        )

        return
      }


      await carregarMinhasInscricoes()


      setModalInscricao(
        false
      )


      setEditalSelecionado(
        null
      )


      setRespostas(
        {}
      )


      alert(
        "Inscrição realizada com sucesso."
      )


    } catch (error) {

      console.error(
        "Erro ao realizar inscrição:",
        error
      )


      alert(
        "Erro ao realizar inscrição."
      )


    } finally {

      setEnviando(
        false
      )

    }

  }


  /* =========================================
     LOADING
  ========================================= */

  if (
    loading
  ) {

    return (

      <main className="editais-loading">

        Carregando editais...

      </main>

    )

  }


  const formularioAtual =
    obterFormulario(
      editalSelecionado
    )


  return (

    <main className="editais-page">


      {/* =====================================
          TOPO
      ===================================== */}

      <button
        type="button"
        className="editais-back"
        onClick={() =>
          navigate(
            "/painel"
          )
        }
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </button>


      <div className="editais-container">


        {/* =================================
            HEADER
        ================================= */}

        <header className="editais-header">

          <div>

            <span>
              CORPORAÇÃO
            </span>


            <h1>
              Editais
            </h1>


            <p>
              Consulte processos seletivos,
              convocações, cursos e comunicados
              oficiais da corporação.
            </p>

          </div>

        </header>


        {/* =================================
            RESUMO
        ================================= */}

        <section className="editais-summary">


          <article>

            <div className="editais-summary-icon">

              <FileText
                size={22}
              />

            </div>


            <div>

              <strong>
                {
                  editais.length
                }
              </strong>

              <span>
                Editais disponíveis
              </span>

            </div>

          </article>


          <article>

            <div className="editais-summary-icon">

              <CheckCircle2
                size={22}
              />

            </div>


            <div>

              <strong>

                {
                  editais.filter(
                    (
                      edital
                    ) =>
                      inscricaoDisponivel(
                        edital
                      )
                  ).length
                }

              </strong>

              <span>
                Inscrições abertas
              </span>

            </div>

          </article>


          <article>

            <div className="editais-summary-icon">

              <Send
                size={22}
              />

            </div>


            <div>

              <strong>
                {
                  minhasInscricoes.length
                }
              </strong>

              <span>
                Minhas inscrições
              </span>

            </div>

          </article>

        </section>


        {/* =================================
            ABAS
        ================================= */}

        <div className="editais-tabs">

          <button
            type="button"
            className={
              aba ===
              "editais"
                ? "active"
                : ""
            }
            onClick={() =>
              setAba(
                "editais"
              )
            }
          >

            Editais

          </button>


          <button
            type="button"
            className={
              aba ===
              "inscricoes"
                ? "active"
                : ""
            }
            onClick={() =>
              setAba(
                "inscricoes"
              )
            }
          >

            Minhas inscrições

          </button>

        </div>


        {/* =================================
            EDITAIS
        ================================= */}

        {
          aba ===
          "editais" && (

            <section className="editais-panel">


              {/* FILTROS */}

              <div className="editais-panel-header">

                <div>

                  <h2>
                    Editais publicados
                  </h2>

                  <p>

                    {
                      editaisFiltrados.length
                    }{" "}

                    edital(is) encontrado(s)

                  </p>

                </div>


                <div className="editais-filters">


                  <div className="editais-search">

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
                      placeholder="Buscar edital..."
                    />

                  </div>


                  <select
                    value={
                      filtroCategoria
                    }
                    onChange={(
                      event
                    ) =>
                      setFiltroCategoria(
                        event.target.value
                      )
                    }
                  >

                    <option value="Todas">
                      Todas as categorias
                    </option>


                    {
                      categorias.map(
                        (
                          categoria
                        ) => (

                          <option
                            key={
                              categoria
                            }
                            value={
                              categoria
                            }
                          >

                            {
                              categoria
                            }

                          </option>

                        )
                      )
                    }

                  </select>

                </div>

              </div>


              {/* LISTA */}

              {
                editaisFiltrados.length ===
                0 ? (

                  <div className="editais-empty">

                    <BookOpen
                      size={31}
                    />


                    <strong>
                      Nenhum edital encontrado
                    </strong>


                    <p>
                      Não existem editais correspondentes
                      aos filtros selecionados.
                    </p>

                  </div>

                ) : (

                  <div className="editais-grid">


                    {
                      editaisFiltrados.map(
                        (
                          edital
                        ) => {

                          const aberto =
                            inscricaoDisponivel(
                              edital
                            )


                          const inscrito =
                            jaInscrito(
                              edital.id
                            )


                          return (

                            <article
                              className="editais-card"
                              key={
                                edital.id
                              }
                            >


                              <div className="editais-card-top">


                                <div className="editais-card-icon">

                                  <FileText
                                    size={21}
                                  />

                                </div>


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

                              </div>


                              <div className="editais-card-code">

                                {
                                  edital.codigo
                                }

                                <span>
                                  {
                                    edital.categoria
                                  }
                                </span>

                              </div>


                              <h3>

                                {
                                  edital.titulo
                                }

                              </h3>


                              <p className="editais-card-description">

                                {
                                  edital.resumo ||
                                  "Consulte o edital para visualizar todas as informações."
                                }

                              </p>


                              <div className="editais-card-dates">


                                <div>

                                  <CalendarDays
                                    size={15}
                                  />

                                  <span>

                                    <small>
                                      Publicação
                                    </small>

                                    <strong>

                                      {
                                        formatarData(
                                          edital.data_publicacao
                                        )
                                      }

                                    </strong>

                                  </span>

                                </div>


                                <div>

                                  <Clock3
                                    size={15}
                                  />

                                  <span>

                                    <small>
                                      Encerramento
                                    </small>

                                    <strong>

                                      {
                                        formatarData(
                                          edital.data_encerramento
                                        )
                                      }

                                    </strong>

                                  </span>

                                </div>

                              </div>


                              <div className="editais-card-footer">


                                <div>

                                  {
                                    inscrito ? (

                                      <span className="editais-card-registration registered">

                                        <CheckCircle2
                                          size={14}
                                        />

                                        Inscrito

                                      </span>

                                    ) : aberto ? (

                                      <span className="editais-card-registration open">

                                        Inscrições abertas

                                      </span>

                                    ) : (

                                      <span className="editais-card-registration closed">

                                        Inscrições fechadas

                                      </span>

                                    )
                                  }

                                </div>


                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditalSelecionado(
                                      edital
                                    )
                                  }
                                >

                                  Ver edital

                                  <ChevronRight
                                    size={15}
                                  />

                                </button>

                              </div>

                            </article>

                          )

                        }
                      )
                    }

                  </div>

                )
              }

            </section>

          )
        }


        {/* =================================
            MINHAS INSCRIÇÕES
        ================================= */}

        {
          aba ===
          "inscricoes" && (

            <section className="editais-panel">


              <div className="editais-panel-header">

                <div>

                  <h2>
                    Minhas inscrições
                  </h2>

                  <p>
                    Acompanhe suas inscrições
                    realizadas nos editais.
                  </p>

                </div>

              </div>


              {
                minhasInscricoes.length ===
                0 ? (

                  <div className="editais-empty">

                    <Send
                      size={31}
                    />


                    <strong>
                      Nenhuma inscrição realizada
                    </strong>


                    <p>
                      Quando você se inscrever em
                      um edital, ele aparecerá aqui.
                    </p>

                  </div>

                ) : (

                  <div className="editais-inscricoes-list">


                    {
                      minhasInscricoes.map(
                        (
                          inscricao
                        ) => (

                          <article
                            className="editais-inscricao-card"
                            key={
                              inscricao.id
                            }
                          >


                            <div className="editais-inscricao-main">


                              <div className="editais-inscricao-icon">

                                <FileText
                                  size={20}
                                />

                              </div>


                              <div>

                                <span>
                                  {
                                    inscricao.codigo
                                  }
                                </span>


                                <h3>
                                  {
                                    inscricao.titulo
                                  }
                                </h3>


                                <p>
                                  {
                                    inscricao.categoria
                                  }
                                </p>

                              </div>

                            </div>


                            <div className="editais-inscricao-info">


                              <div>

                                <span>
                                  Inscrição
                                </span>

                                <strong>
                                  {
                                    formatarData(
                                      inscricao.criado_em
                                    )
                                  }
                                </strong>

                              </div>


                              <div>

                                <span>
                                  Situação
                                </span>

                                <strong
                                  className={
                                    classeInscricao(
                                      inscricao.status
                                    )
                                  }
                                >

                                  {
                                    inscricao.status
                                  }

                                </strong>

                              </div>


                              {
                                inscricao.observacoes_admin && (

                                  <div className="editais-inscricao-observation">

                                    <span>
                                      Observação
                                    </span>

                                    <strong>
                                      {
                                        inscricao.observacoes_admin
                                      }
                                    </strong>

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
          MODAL DO EDITAL
      ===================================== */}

      {
        editalSelecionado && (

          <div
            className="editais-modal-overlay"
            onClick={() =>
              setEditalSelecionado(
                null
              )
            }
          >

            <div
              className="editais-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >


              <button
                type="button"
                className="editais-modal-close"
                onClick={() =>
                  setEditalSelecionado(
                    null
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <div className="editais-modal-heading">

                <span>
                  {
                    editalSelecionado.codigo
                  }
                </span>


                <h2>
                  {
                    editalSelecionado.titulo
                  }
                </h2>


                <div className="editais-modal-heading-bottom">

                  <span>
                    {
                      editalSelecionado.categoria
                    }
                  </span>


                  <span
                    className={
                      classeStatus(
                        editalSelecionado.status
                      )
                    }
                  >

                    {
                      editalSelecionado.status
                    }

                  </span>

                </div>

              </div>


              <div className="editais-modal-info">


                <div>

                  <span>
                    Publicação
                  </span>

                  <strong>

                    {
                      formatarData(
                        editalSelecionado.data_publicacao
                      )
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Encerramento
                  </span>

                  <strong>

                    {
                      formatarData(
                        editalSelecionado.data_encerramento
                      )
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Responsável
                  </span>

                  <strong>

                    {
                      editalSelecionado.criado_por_nome
                    }

                  </strong>

                </div>

              </div>


              {
                editalSelecionado.resumo && (

                  <div className="editais-modal-summary">

                    <span>
                      Resumo
                    </span>

                    <p>
                      {
                        editalSelecionado.resumo
                      }
                    </p>

                  </div>

                )
              }


              <div className="editais-modal-content">

                <span>
                  Edital
                </span>


                <p>
                  {
                    editalSelecionado.conteudo
                  }
                </p>

              </div>


              <div className="editais-modal-actions">


                {
                  editalSelecionado.link_externo && (

                    <button
                      type="button"
                      className="editais-external-button"
                      onClick={() =>
                        window.open(
                          editalSelecionado.link_externo!,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                    >

                      Abrir link externo

                    </button>

                  )
                }


                {
                  jaInscrito(
                    editalSelecionado.id
                  ) ? (

                    <button
                      type="button"
                      className="editais-registered-button"
                      disabled
                    >

                      <CheckCircle2
                        size={16}
                      />

                      Inscrição realizada

                    </button>

                  ) : inscricaoDisponivel(
                    editalSelecionado
                  ) ? (

                    <button
                      type="button"
                      className="editais-apply-button"
                      onClick={
                        abrirInscricao
                      }
                    >

                      <Send
                        size={16}
                      />

                      Realizar inscrição

                    </button>

                  ) : (

                    <button
                      type="button"
                      className="editais-closed-button"
                      disabled
                    >

                      Inscrições fechadas

                    </button>

                  )
                }

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          MODAL INSCRIÇÃO
      ===================================== */}

      {
        modalInscricao &&
        editalSelecionado && (

          <div
            className="editais-modal-overlay editais-modal-overlay-front"
            onClick={() =>
              setModalInscricao(
                false
              )
            }
          >

            <div
              className="editais-modal editais-application-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >


              <button
                type="button"
                className="editais-modal-close"
                onClick={() =>
                  setModalInscricao(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <div className="editais-modal-heading">

                <span>
                  INSCRIÇÃO
                </span>


                <h2>
                  {
                    editalSelecionado.titulo
                  }
                </h2>


                <p>
                  Preencha as informações solicitadas
                  para concluir sua inscrição.
                </p>

              </div>


              {
                formularioAtual.length ===
                0 ? (

                  <div className="editais-application-empty">

                    <CheckCircle2
                      size={27}
                    />


                    <strong>
                      Nenhuma informação adicional necessária
                    </strong>


                    <p>
                      Clique em confirmar para
                      realizar sua inscrição.
                    </p>

                  </div>

                ) : (

                  <div className="editais-application-fields">


                    {
                      formularioAtual.map(
                        (
                          pergunta,
                          indice
                        ) => {

                          const chave =
                            pergunta.id ||
                            String(
                              indice
                            )


                          return (

                            <label
                              className="editais-field"
                              key={
                                chave
                              }
                            >

                              <span>

                                {
                                  pergunta.pergunta
                                }

                                {
                                  pergunta.obrigatoria &&
                                  " *"
                                }

                              </span>


                              {
                                pergunta.tipo ===
                                "textarea" ? (

                                  <textarea
                                    rows={4}
                                    value={
                                      respostas[
                                        chave
                                      ] || ""
                                    }
                                    onChange={(
                                      event
                                    ) =>
                                      alterarResposta(
                                        chave,
                                        event.target.value
                                      )
                                    }
                                  />

                                ) : (

                                  <input
                                    type="text"
                                    value={
                                      respostas[
                                        chave
                                      ] || ""
                                    }
                                    onChange={(
                                      event
                                    ) =>
                                      alterarResposta(
                                        chave,
                                        event.target.value
                                      )
                                    }
                                  />

                                )
                              }

                            </label>

                          )

                        }
                      )
                    }

                  </div>

                )
              }


              <div className="editais-application-actions">


                <button
                  type="button"
                  className="editais-cancel-button"
                  onClick={() =>
                    setModalInscricao(
                      false
                    )
                  }
                  disabled={
                    enviando
                  }
                >

                  Cancelar

                </button>


                <button
                  type="button"
                  className="editais-confirm-button"
                  onClick={
                    enviarInscricao
                  }
                  disabled={
                    enviando
                  }
                >

                  {
                    enviando
                      ? "Enviando..."
                      : "Confirmar inscrição"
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


export default Editais