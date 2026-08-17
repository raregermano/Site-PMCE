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
  ClipboardList,
  ExternalLink,
  FileText,
  FolderSearch2,
  Image as ImageIcon,
  Link2,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react"

import "./Corregedoria.css"


type Caso = {
  id: number
  codigo: string

  titulo: string
  tipo: string

  investigado_id: string | null
  investigado_qra: string | null
  investigado_rg: string | null

  descricao: string

  status: string
  prioridade: string

  responsavel_id: string | null
  responsavel_nome: string | null

  resultado: string | null
  decisao_final: string | null

  concluido_em: string | null

  criado_por_id: string
  criado_por_nome: string

  criado_em: string
  atualizado_em: string

  total_andamentos?: number
  total_provas?: number
}


type Andamento = {
  id: number
  caso_id: number

  tipo: string
  titulo: string
  descricao: string | null

  criado_por_id: string
  criado_por_nome: string

  criado_em: string
}


type Prova = {
  id: number
  caso_id: number

  tipo: string

  nome_original: string | null
  nome_arquivo: string | null

  arquivo_url: string | null
  link_externo: string | null

  descricao: string | null

  enviado_por_id: string
  enviado_por_nome: string

  criado_em: string
}


type CasoDetalhes = {
  caso: Caso
  andamentos: Andamento[]
  provas: Prova[]
}


function Corregedoria() {

  const navigate =
    useNavigate()


  /* =========================================
     DADOS
  ========================================= */

  const [
    casos,
    setCasos,
  ] = useState<Caso[]>([])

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

  const [
    filtroPrioridade,
    setFiltroPrioridade,
  ] = useState("Todas")

  const [
    filtroTipo,
    setFiltroTipo,
  ] = useState("Todos")


  /* =========================================
     MODAIS
  ========================================= */

  const [
    modalNovo,
    setModalNovo,
  ] = useState(false)

  const [
    modalDetalhes,
    setModalDetalhes,
  ] = useState(false)

  const [
    modalAndamento,
    setModalAndamento,
  ] = useState(false)

  const [
    modalProva,
    setModalProva,
  ] = useState(false)

  const [
    modalConclusao,
    setModalConclusao,
  ] = useState(false)

  const [
    casoSelecionado,
    setCasoSelecionado,
  ] = useState<CasoDetalhes | null>(
    null
  )


  /* =========================================
     NOVO CASO
  ========================================= */

  const [
    titulo,
    setTitulo,
  ] = useState("")

  const [
    tipo,
    setTipo,
  ] = useState("Investigação")

  const [
    investigadoId,
    setInvestigadoId,
  ] = useState("")

  const [
    investigadoQra,
    setInvestigadoQra,
  ] = useState("")

  const [
    investigadoRg,
    setInvestigadoRg,
  ] = useState("")

  const [
    descricao,
    setDescricao,
  ] = useState("")

  const [
    prioridade,
    setPrioridade,
  ] = useState("Média")

  const [
    responsavelId,
    setResponsavelId,
  ] = useState("")

  const [
    responsavelNome,
    setResponsavelNome,
  ] = useState("")


  /* =========================================
     ANDAMENTO
  ========================================= */

  const [
    andamentoTipo,
    setAndamentoTipo,
  ] = useState("Andamento")

  const [
    andamentoTitulo,
    setAndamentoTitulo,
  ] = useState("")

  const [
    andamentoDescricao,
    setAndamentoDescricao,
  ] = useState("")


  /* =========================================
     PROVAS
  ========================================= */

  const [
    provaModo,
    setProvaModo,
  ] = useState<
    "arquivo" |
    "link"
  >("arquivo")

  const [
    provaArquivo,
    setProvaArquivo,
  ] = useState<File | null>(
    null
  )

  const [
    provaLink,
    setProvaLink,
  ] = useState("")

  const [
    provaDescricao,
    setProvaDescricao,
  ] = useState("")


  /* =========================================
     CONCLUSÃO
  ========================================= */

  const [
    resultado,
    setResultado,
  ] = useState("Arquivado")

  const [
    decisaoFinal,
    setDecisaoFinal,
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
          ?.gerenciarCorregedoria !==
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
        "Erro ao validar Corregedoria:",
        error
      )

      navigate(
        "/painel"
      )

      return false

    }

  }


  /* =========================================
     CARREGAR CASOS
  ========================================= */

  async function carregarCasos() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos`,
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


      setCasos(
        data
      )

    } catch (error) {

      console.error(
        "Erro ao carregar casos:",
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


        await carregarCasos()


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

  const casosFiltrados =
    useMemo(
      () => {

        const texto =
          busca
            .trim()
            .toLowerCase()


        return casos.filter(
          (
            caso
          ) => {

            const correspondeBusca =
              !texto ||

              caso.codigo
                .toLowerCase()
                .includes(
                  texto
                ) ||

              caso.titulo
                .toLowerCase()
                .includes(
                  texto
                ) ||

              caso.investigado_qra
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              caso.investigado_rg
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              caso.investigado_id
                ?.toLowerCase()
                .includes(
                  texto
                )


            const correspondeStatus =
              filtroStatus ===
                "Todos" ||

              caso.status ===
                filtroStatus


            const correspondePrioridade =
              filtroPrioridade ===
                "Todas" ||

              caso.prioridade ===
                filtroPrioridade


            const correspondeTipo =
              filtroTipo ===
                "Todos" ||

              caso.tipo ===
                filtroTipo


            return (
              correspondeBusca &&
              correspondeStatus &&
              correspondePrioridade &&
              correspondeTipo
            )

          }
        )

      },
      [
        casos,
        busca,
        filtroStatus,
        filtroPrioridade,
        filtroTipo,
      ]
    )


  /* =========================================
     TIPOS DISPONÍVEIS
  ========================================= */

  const tiposDisponiveis =
    useMemo(
      () => {

        return Array.from(
          new Set(
            casos.map(
              (
                caso
              ) =>
                caso.tipo
            )
          )
        )

      },
      [
        casos,
      ]
    )


  /* =========================================
     STATUS
  ========================================= */

  function normalizarClasse(
    valor: string
  ) {

    return valor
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

  }


  function classeStatus(
    valor: string
  ) {

    return (
      `corregedoria-status corregedoria-status-${normalizarClasse(
        valor
      )}`
    )

  }


  function classePrioridade(
    valor: string
  ) {

    return (
      `corregedoria-prioridade corregedoria-prioridade-${normalizarClasse(
        valor
      )}`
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
     LIMPAR NOVO CASO
  ========================================= */

  function limparNovoCaso() {

    setTitulo("")
    setTipo("Investigação")

    setInvestigadoId("")
    setInvestigadoQra("")
    setInvestigadoRg("")

    setDescricao("")

    setPrioridade("Média")

    setResponsavelId("")
    setResponsavelNome("")

  }


  /* =========================================
     CRIAR CASO
  ========================================= */

  async function criarCaso() {

    if (
      !titulo.trim()
    ) {

      alert(
        "Informe o título do caso."
      )

      return
    }


    if (
      !descricao.trim()
    ) {

      alert(
        "Informe a descrição inicial."
      )

      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos`,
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

                tipo,

                investigado_id:
                  investigadoId.trim(),

                investigado_qra:
                  investigadoQra.trim(),

                investigado_rg:
                  investigadoRg.trim(),

                descricao:
                  descricao.trim(),

                prioridade,

                responsavel_id:
                  responsavelId.trim(),

                responsavel_nome:
                  responsavelNome.trim(),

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
          "Não foi possível criar o caso."
        )

        return
      }


      await carregarCasos()


      setModalNovo(
        false
      )


      limparNovoCaso()

    } catch (error) {

      console.error(
        "Erro ao criar caso:",
        error
      )


      alert(
        "Erro ao criar caso."
      )

    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     ABRIR DETALHES
  ========================================= */

  async function abrirCaso(
    caso: Caso
  ) {

    try {

      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos/${caso.id}`,
          {
            credentials:
              "include",

            cache:
              "no-store",
          }
        )


      const data =
        await response.json()


      if (
        !response.ok
      ) {

        alert(
          data.message ||
          "Não foi possível abrir o caso."
        )

        return
      }


      setCasoSelecionado(
        data
      )


      setModalDetalhes(
        true
      )

    } catch (error) {

      console.error(
        "Erro ao abrir caso:",
        error
      )

    }

  }


  /* =========================================
     RECARREGAR CASO ABERTO
  ========================================= */

  async function recarregarCasoAberto() {

    if (
      !casoSelecionado
    ) {
      return
    }


    const response =
      await fetch(
        `${API_URL}/api/corregedoria/casos/${casoSelecionado.caso.id}`,
        {
          credentials:
            "include",

          cache:
            "no-store",
        }
      )


    if (
      response.ok
    ) {

      const data =
        await response.json()

      setCasoSelecionado(
        data
      )

    }

  }


  /* =========================================
     ADICIONAR ANDAMENTO
  ========================================= */

  async function adicionarAndamento() {

    if (
      !casoSelecionado
    ) {
      return
    }


    if (
      !andamentoTitulo.trim()
    ) {

      alert(
        "Informe o título do andamento."
      )

      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos/${casoSelecionado.caso.id}/andamentos`,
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

                tipo:
                  andamentoTipo,

                titulo:
                  andamentoTitulo.trim(),

                descricao:
                  andamentoDescricao.trim(),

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
          "Não foi possível adicionar o andamento."
        )

        return
      }


      await recarregarCasoAberto()

      await carregarCasos()


      setModalAndamento(
        false
      )


      setAndamentoTipo(
        "Andamento"
      )

      setAndamentoTitulo("")
      setAndamentoDescricao("")

    } catch (error) {

      console.error(
        error
      )

    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     ANEXAR PROVA
  ========================================= */

  async function adicionarProva() {

    if (
      !casoSelecionado
    ) {
      return
    }


    try {

      setSalvando(
        true
      )


      let response:
        Response


      if (
        provaModo ===
        "arquivo"
      ) {

        if (
          !provaArquivo
        ) {

          alert(
            "Selecione um arquivo."
          )

          return
        }


        const formData =
          new FormData()


        formData.append(
          "arquivo",
          provaArquivo
        )


        formData.append(
          "descricao",
          provaDescricao.trim()
        )


        response =
          await fetch(
            `${API_URL}/api/corregedoria/casos/${casoSelecionado.caso.id}/provas`,
            {
              method:
                "POST",

              credentials:
                "include",

              body:
                formData,
            }
          )

      } else {

        if (
          !provaLink.trim()
        ) {

          alert(
            "Informe o link da prova."
          )

          return
        }


        response =
          await fetch(
            `${API_URL}/api/corregedoria/casos/${casoSelecionado.caso.id}/provas/link`,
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

                  link:
                    provaLink.trim(),

                  descricao:
                    provaDescricao.trim(),

                }),
            }
          )

      }


      const data =
        await response.json()


      if (
        !response.ok
      ) {

        alert(
          data.message ||
          "Não foi possível adicionar a prova."
        )

        return
      }


      await recarregarCasoAberto()

      await carregarCasos()


      setModalProva(
        false
      )


      setProvaArquivo(
        null
      )

      setProvaLink("")
      setProvaDescricao("")

    } catch (error) {

      console.error(
        "Erro ao adicionar prova:",
        error
      )


      alert(
        "Erro ao adicionar prova."
      )

    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     REMOVER PROVA
  ========================================= */

  async function removerProva(
    prova: Prova
  ) {

    const confirmar =
      window.confirm(
        "Deseja remover esta prova?"
      )


    if (
      !confirmar
    ) {
      return
    }


    try {

      const response =
        await fetch(
          `${API_URL}/api/corregedoria/provas/${prova.id}`,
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
          "Não foi possível remover a prova."
        )

        return
      }


      await recarregarCasoAberto()

      await carregarCasos()

    } catch (error) {

      console.error(
        error
      )

    }

  }


  /* =========================================
     ATUALIZAR STATUS
  ========================================= */

  async function atualizarCaso(
    novosDados: {
      status?: string
      prioridade?: string
    }
  ) {

    if (
      !casoSelecionado
    ) {
      return
    }


    try {

      const caso =
        casoSelecionado.caso


      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos/${caso.id}`,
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
                  novosDados.status ||
                  caso.status,

                prioridade:
                  novosDados.prioridade ||
                  caso.prioridade,

                responsavel_id:
                  caso.responsavel_id,

                responsavel_nome:
                  caso.responsavel_nome,

              }),
          }
        )


      if (
        response.ok
      ) {

        await recarregarCasoAberto()

        await carregarCasos()

      }

    } catch (error) {

      console.error(
        "Erro ao atualizar caso:",
        error
      )

    }

  }


  /* =========================================
     CONCLUIR
  ========================================= */

  async function concluirCaso() {

    if (
      !casoSelecionado
    ) {
      return
    }


    if (
      !resultado.trim()
    ) {

      alert(
        "Informe o resultado."
      )

      return
    }


    if (
      !decisaoFinal.trim()
    ) {

      alert(
        "Informe a decisão final."
      )

      return
    }


    try {

      setSalvando(
        true
      )


      const response =
        await fetch(
          `${API_URL}/api/corregedoria/casos/${casoSelecionado.caso.id}/concluir`,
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

                resultado,

                decisao_final:
                  decisaoFinal.trim(),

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
          "Não foi possível concluir o caso."
        )

        return
      }


      await recarregarCasoAberto()

      await carregarCasos()


      setModalConclusao(
        false
      )


      setResultado(
        "Arquivado"
      )

      setDecisaoFinal("")

    } catch (error) {

      console.error(
        error
      )

    } finally {

      setSalvando(
        false
      )

    }

  }


  /* =========================================
     URL DA PROVA
  ========================================= */

  function obterUrlProva(
    prova: Prova
  ) {

    if (
      prova.link_externo
    ) {
      return prova.link_externo
    }


    if (
      prova.arquivo_url
    ) {

      return (
        `${API_URL}${prova.arquivo_url}`
      )

    }


    return null

  }


  /* =========================================
     LOADING
  ========================================= */

  if (
    carregando
  ) {

    return (

      <main className="corregedoria-loading">

        Carregando Corregedoria...

      </main>

    )

  }


  return (

    <main className="corregedoria-page">


      <Link
        to="/painel"
        className="corregedoria-back"
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      <div className="corregedoria-container">


        {/* =================================
            HEADER
        ================================= */}

        <header className="corregedoria-header">

          <div>

            <span>
              CONTROLE INTERNO
            </span>


            <h1>
              Corregedoria
            </h1>


            <p>
              Gerencie investigações, processos
              internos, provas e decisões disciplinares.
            </p>

          </div>


          <button
            type="button"
            className="corregedoria-new"
            onClick={() => {

              limparNovoCaso()

              setModalNovo(
                true
              )

            }}
          >

            <Plus
              size={18}
            />

            Novo caso

          </button>

        </header>


        {/* =================================
            RESUMO
        ================================= */}

        <section className="corregedoria-summary">


          <article>

            <div>

              <FolderSearch2
                size={22}
              />

            </div>


            <strong>

              {
                casos.filter(
                  (
                    caso
                  ) =>
                    caso.status ===
                    "Aberto"
                ).length
              }

            </strong>


            <span>
              Casos abertos
            </span>

          </article>


          <article>

            <div>

              <Search
                size={22}
              />

            </div>


            <strong>

              {
                casos.filter(
                  (
                    caso
                  ) =>
                    caso.status ===
                    "Em investigação"
                ).length
              }

            </strong>


            <span>
              Em investigação
            </span>

          </article>


          <article>

            <div>

              <ShieldAlert
                size={22}
              />

            </div>


            <strong>

              {
                casos.filter(
                  (
                    caso
                  ) =>
                    caso.status ===
                    "Aguardando decisão"
                ).length
              }

            </strong>


            <span>
              Aguardando decisão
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
                casos.filter(
                  (
                    caso
                  ) =>
                    caso.status ===
                    "Concluído"
                ).length
              }

            </strong>


            <span>
              Concluídos
            </span>

          </article>

        </section>


        {/* =================================
            LISTA
        ================================= */}

        <section className="corregedoria-panel">


          <div className="corregedoria-panel-header">


            <div>

              <h2>
                Processos e investigações
              </h2>


              <p>

                {
                  casosFiltrados.length
                }{" "}

                registro(s) encontrado(s)

              </p>

            </div>


            <div className="corregedoria-filters">


              <div className="corregedoria-search">

                <Search
                  size={17}
                />


                <input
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
                  placeholder="Buscar COR, QRA, RG ou ID..."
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

                <option value="Aberto">
                  Aberto
                </option>

                <option value="Em investigação">
                  Em investigação
                </option>

                <option value="Aguardando decisão">
                  Aguardando decisão
                </option>

                <option value="Concluído">
                  Concluído
                </option>

                <option value="Arquivado">
                  Arquivado
                </option>

              </select>


              <select
                value={
                  filtroPrioridade
                }
                onChange={(
                  event
                ) =>
                  setFiltroPrioridade(
                    event.target.value
                  )
                }
              >

                <option value="Todas">
                  Todas as prioridades
                </option>

                <option value="Baixa">
                  Baixa
                </option>

                <option value="Média">
                  Média
                </option>

                <option value="Alta">
                  Alta
                </option>

              </select>


              <select
                value={
                  filtroTipo
                }
                onChange={(
                  event
                ) =>
                  setFiltroTipo(
                    event.target.value
                  )
                }
              >

                <option value="Todos">
                  Todos os tipos
                </option>


                {
                  tiposDisponiveis.map(
                    (
                      item
                    ) => (

                      <option
                        key={
                          item
                        }
                        value={
                          item
                        }
                      >

                        {
                          item
                        }

                      </option>

                    )
                  )
                }

              </select>

            </div>

          </div>


          {
            casosFiltrados.length ===
            0 ? (

              <div className="corregedoria-empty">

                <FolderSearch2
                  size={32}
                />


                <strong>
                  Nenhum caso encontrado
                </strong>

              </div>

            ) : (

              <div className="corregedoria-grid">


                {
                  casosFiltrados.map(
                    (
                      caso
                    ) => (

                      <article
                        className="corregedoria-card"
                        key={
                          caso.id
                        }
                      >


                        <div className="corregedoria-card-top">


                          <div>

                            <span className="corregedoria-code">

                              {
                                caso.codigo
                              }

                            </span>


                            <span
                              className={
                                classePrioridade(
                                  caso.prioridade
                                )
                              }
                            >

                              {
                                caso.prioridade
                              }

                            </span>

                          </div>


                          <span
                            className={
                              classeStatus(
                                caso.status
                              )
                            }
                          >

                            {
                              caso.status
                            }

                          </span>

                        </div>


                        <h3>
                          {
                            caso.titulo
                          }
                        </h3>


                        <span className="corregedoria-card-type">

                          {
                            caso.tipo
                          }

                        </span>


                        <div className="corregedoria-investigado">

                          <UserRound
                            size={17}
                          />


                          <div>

                            <span>
                              Investigado
                            </span>


                            <strong>

                              {
                                caso.investigado_qra ||
                                "Não informado"
                              }

                            </strong>


                            <small>

                              RG{" "}

                              {
                                caso.investigado_rg ||
                                "N/D"
                              }

                              {
                                caso.investigado_id
                                  ? ` • ID ${caso.investigado_id}`
                                  : ""
                              }

                            </small>

                          </div>

                        </div>


                        <p className="corregedoria-card-description">

                          {
                            caso.descricao
                          }

                        </p>


                        <div className="corregedoria-card-stats">


                          <span>

                            <ClipboardList
                              size={14}
                            />

                            {
                              caso.total_andamentos ||
                              0
                            }{" "}

                            andamento(s)

                          </span>


                          <span>

                            <FileText
                              size={14}
                            />

                            {
                              caso.total_provas ||
                              0
                            }{" "}

                            prova(s)

                          </span>

                        </div>


                        <div className="corregedoria-card-footer">


                          <span>

                            Responsável:{" "}

                            <strong>

                              {
                                caso.responsavel_nome ||
                                "Não definido"
                              }

                            </strong>

                          </span>


                          <button
                            type="button"
                            onClick={() =>
                              abrirCaso(
                                caso
                              )
                            }
                          >

                            Ver processo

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

      </div>


      {/* =====================================
          NOVO CASO
      ===================================== */}

      {
        modalNovo && (

          <div className="corregedoria-modal-overlay">


            <div className="corregedoria-modal">


              <button
                type="button"
                className="corregedoria-modal-close"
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


              <span className="corregedoria-modal-label">

                CORREGEDORIA

              </span>


              <h2>
                Abrir novo caso
              </h2>


              <div className="corregedoria-form-grid">


                <label>

                  <span>
                    Título *
                  </span>


                  <input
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
                    Tipo
                  </span>


                  <select
                    value={
                      tipo
                    }
                    onChange={(
                      event
                    ) =>
                      setTipo(
                        event.target.value
                      )
                    }
                  >

                    <option value="Investigação">
                      Investigação
                    </option>

                    <option value="Denúncia">
                      Denúncia
                    </option>

                    <option value="Processo interno">
                      Processo interno
                    </option>

                    <option value="Apuração disciplinar">
                      Apuração disciplinar
                    </option>

                    <option value="Sindicância">
                      Sindicância
                    </option>

                  </select>

                </label>

              </div>


              <div className="corregedoria-form-grid">


                <label>

                  <span>
                    QRA do investigado
                  </span>


                  <input
                    value={
                      investigadoQra
                    }
                    onChange={(
                      event
                    ) =>
                      setInvestigadoQra(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label>

                  <span>
                    RG
                  </span>


                  <input
                    value={
                      investigadoRg
                    }
                    onChange={(
                      event
                    ) =>
                      setInvestigadoRg(
                        event.target.value
                      )
                    }
                  />

                </label>

              </div>


              <div className="corregedoria-form-grid">


                <label>

                  <span>
                    ID
                  </span>


                  <input
                    value={
                      investigadoId
                    }
                    onChange={(
                      event
                    ) =>
                      setInvestigadoId(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label>

                  <span>
                    Prioridade
                  </span>


                  <select
                    value={
                      prioridade
                    }
                    onChange={(
                      event
                    ) =>
                      setPrioridade(
                        event.target.value
                      )
                    }
                  >

                    <option value="Baixa">
                      Baixa
                    </option>

                    <option value="Média">
                      Média
                    </option>

                    <option value="Alta">
                      Alta
                    </option>

                  </select>

                </label>

              </div>


              <label className="corregedoria-full-field">

                <span>
                  Descrição inicial *
                </span>


                <textarea
                  rows={6}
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


              <div className="corregedoria-form-grid">


                <label>

                  <span>
                    Responsável
                  </span>


                  <input
                    value={
                      responsavelNome
                    }
                    onChange={(
                      event
                    ) =>
                      setResponsavelNome(
                        event.target.value
                      )
                    }
                    placeholder="Nome do responsável"
                  />

                </label>


                <label>

                  <span>
                    Discord ID do responsável
                  </span>


                  <input
                    value={
                      responsavelId
                    }
                    onChange={(
                      event
                    ) =>
                      setResponsavelId(
                        event.target.value
                      )
                    }
                  />

                </label>

              </div>


              <div className="corregedoria-modal-actions">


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
                  onClick={
                    criarCaso
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Abrindo..."
                      : "Abrir caso"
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
        modalDetalhes &&
        casoSelecionado && (

          <div className="corregedoria-modal-overlay">


            <div className="corregedoria-modal corregedoria-details-modal">


              <button
                type="button"
                className="corregedoria-modal-close"
                onClick={() =>
                  setModalDetalhes(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="corregedoria-modal-label">

                {
                  casoSelecionado.caso.codigo
                }

              </span>


              <h2>

                {
                  casoSelecionado.caso.titulo
                }

              </h2>


              <div className="corregedoria-details-tags">


                <span
                  className={
                    classeStatus(
                      casoSelecionado.caso.status
                    )
                  }
                >

                  {
                    casoSelecionado.caso.status
                  }

                </span>


                <span
                  className={
                    classePrioridade(
                      casoSelecionado.caso.prioridade
                    )
                  }
                >

                  {
                    casoSelecionado.caso.prioridade
                  }

                </span>


                <span className="corregedoria-type-tag">

                  {
                    casoSelecionado.caso.tipo
                  }

                </span>

              </div>


              <div className="corregedoria-details-grid">


                <div>

                  <span>
                    Investigado
                  </span>

                  <strong>

                    {
                      casoSelecionado.caso.investigado_qra ||
                      "Não informado"
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    RG
                  </span>

                  <strong>

                    {
                      casoSelecionado.caso.investigado_rg ||
                      "N/D"
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    ID
                  </span>

                  <strong>

                    {
                      casoSelecionado.caso.investigado_id ||
                      "N/D"
                    }

                  </strong>

                </div>


                <div>

                  <span>
                    Responsável
                  </span>

                  <strong>

                    {
                      casoSelecionado.caso.responsavel_nome ||
                      "Não definido"
                    }

                  </strong>

                </div>

              </div>


              <div className="corregedoria-details-description">

                <span>
                  Descrição inicial
                </span>

                <p>

                  {
                    casoSelecionado.caso.descricao
                  }

                </p>

              </div>


              <div className="corregedoria-details-controls">


                <select
                  value={
                    casoSelecionado.caso.status
                  }
                  onChange={(
                    event
                  ) =>
                    atualizarCaso({
                      status:
                        event.target.value,
                    })
                  }
                >

                  <option value="Aberto">
                    Aberto
                  </option>

                  <option value="Em investigação">
                    Em investigação
                  </option>

                  <option value="Aguardando decisão">
                    Aguardando decisão
                  </option>

                  <option value="Concluído">
                    Concluído
                  </option>

                  <option value="Arquivado">
                    Arquivado
                  </option>

                </select>


                <select
                  value={
                    casoSelecionado.caso.prioridade
                  }
                  onChange={(
                    event
                  ) =>
                    atualizarCaso({
                      prioridade:
                        event.target.value,
                    })
                  }
                >

                  <option value="Baixa">
                    Baixa
                  </option>

                  <option value="Média">
                    Média
                  </option>

                  <option value="Alta">
                    Alta
                  </option>

                </select>


                <button
                  type="button"
                  onClick={() =>
                    setModalAndamento(
                      true
                    )
                  }
                >

                  <Plus
                    size={15}
                  />

                  Andamento

                </button>


                <button
                  type="button"
                  onClick={() =>
                    setModalProva(
                      true
                    )
                  }
                >

                  <Upload
                    size={15}
                  />

                  Prova

                </button>


                {
                  casoSelecionado.caso.status !==
                  "Concluído" && (

                    <button
                      type="button"
                      className="conclude"
                      onClick={() =>
                        setModalConclusao(
                          true
                        )
                      }
                    >

                      <CheckCircle2
                        size={15}
                      />

                      Concluir

                    </button>

                  )
                }

              </div>


              {/* =================================
                  ANDAMENTOS
              ================================= */}

              <section className="corregedoria-section">


                <div className="corregedoria-section-header">

                  <div>

                    <h3>
                      Andamentos
                    </h3>

                    <p>
                      Linha do tempo do processo.
                    </p>

                  </div>

                </div>


                {
                  casoSelecionado.andamentos.length ===
                  0 ? (

                    <div className="corregedoria-section-empty">

                      Nenhum andamento registrado.

                    </div>

                  ) : (

                    <div className="corregedoria-timeline">


                      {
                        casoSelecionado.andamentos.map(
                          (
                            andamento
                          ) => (

                            <article
                              key={
                                andamento.id
                              }
                              className="corregedoria-timeline-item"
                            >


                              <div className="corregedoria-timeline-dot" />


                              <div>

                                <div className="corregedoria-timeline-top">

                                  <strong>

                                    {
                                      andamento.titulo
                                    }

                                  </strong>


                                  <span>

                                    {
                                      formatarData(
                                        andamento.criado_em
                                      )
                                    }

                                  </span>

                                </div>


                                <small>

                                  {
                                    andamento.tipo
                                  }

                                  {" • "}

                                  {
                                    andamento.criado_por_nome
                                  }

                                </small>


                                {
                                  andamento.descricao && (

                                    <p>

                                      {
                                        andamento.descricao
                                      }

                                    </p>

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


              {/* =================================
                  PROVAS
              ================================= */}

              <section className="corregedoria-section">


                <div className="corregedoria-section-header">

                  <div>

                    <h3>
                      Provas e anexos
                    </h3>

                    <p>
                      Imagens, documentos e links vinculados ao caso.
                    </p>

                  </div>


                  <button
                    type="button"
                    onClick={() =>
                      setModalProva(
                        true
                      )
                    }
                  >

                    <Plus
                      size={14}
                    />

                    Adicionar prova

                  </button>

                </div>


                {
                  casoSelecionado.provas.length ===
                  0 ? (

                    <div className="corregedoria-section-empty">

                      Nenhuma prova anexada.

                    </div>

                  ) : (

                    <div className="corregedoria-provas-grid">


                      {
                        casoSelecionado.provas.map(
                          (
                            prova
                          ) => {

                            const url =
                              obterUrlProva(
                                prova
                              )


                            return (

                              <article
                                className="corregedoria-prova-card"
                                key={
                                  prova.id
                                }
                              >


                                <div className="corregedoria-prova-icon">

                                  {
                                    prova.tipo ===
                                    "Imagem" ? (

                                      <ImageIcon
                                        size={21}
                                      />

                                    ) : prova.tipo ===
                                      "Link" ? (

                                      <Link2
                                        size={21}
                                      />

                                    ) : (

                                      <FileText
                                        size={21}
                                      />

                                    )
                                  }

                                </div>


                                <div className="corregedoria-prova-content">

                                  <span>

                                    {
                                      prova.tipo
                                    }

                                  </span>


                                  <strong>

                                    {
                                      prova.nome_original ||
                                      prova.link_externo ||
                                      "Prova"
                                    }

                                  </strong>


                                  {
                                    prova.descricao && (

                                      <p>

                                        {
                                          prova.descricao
                                        }

                                      </p>

                                    )
                                  }


                                  <small>

                                    {
                                      prova.enviado_por_nome
                                    }

                                    {" • "}

                                    {
                                      formatarData(
                                        prova.criado_em
                                      )
                                    }

                                  </small>

                                </div>


                                <div className="corregedoria-prova-actions">


                                  {
                                    url && (

                                      <button
                                        type="button"
                                        onClick={() =>
                                          window.open(
                                            url,
                                            "_blank",
                                            "noopener,noreferrer"
                                          )
                                        }
                                      >

                                        <ExternalLink
                                          size={14}
                                        />

                                      </button>

                                    )
                                  }


                                  <button
                                    type="button"
                                    className="danger"
                                    onClick={() =>
                                      removerProva(
                                        prova
                                      )
                                    }
                                  >

                                    <Trash2
                                      size={14}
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


              {/* =================================
                  DECISÃO
              ================================= */}

              {
                casoSelecionado.caso.resultado && (

                  <section className="corregedoria-decision">


                    <span>
                      DECISÃO FINAL
                    </span>


                    <h3>

                      {
                        casoSelecionado.caso.resultado
                      }

                    </h3>


                    <p>

                      {
                        casoSelecionado.caso.decisao_final
                      }

                    </p>


                    <small>

                      Concluído em{" "}

                      {
                        formatarData(
                          casoSelecionado.caso.concluido_em
                        )
                      }

                    </small>

                  </section>

                )
              }

            </div>

          </div>

        )
      }


      {/* =====================================
          NOVO ANDAMENTO
      ===================================== */}

      {
        modalAndamento &&
        casoSelecionado && (

          <div className="corregedoria-modal-overlay corregedoria-modal-overlay-front">


            <div className="corregedoria-modal corregedoria-small-modal">


              <button
                type="button"
                className="corregedoria-modal-close"
                onClick={() =>
                  setModalAndamento(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="corregedoria-modal-label">

                ANDAMENTO

              </span>


              <h2>
                Adicionar andamento
              </h2>


              <label className="corregedoria-full-field">

                <span>
                  Tipo
                </span>


                <select
                  value={
                    andamentoTipo
                  }
                  onChange={(
                    event
                  ) =>
                    setAndamentoTipo(
                      event.target.value
                    )
                  }
                >

                  <option value="Andamento">
                    Andamento
                  </option>

                  <option value="Oitiva">
                    Oitiva
                  </option>

                  <option value="Depoimento">
                    Depoimento
                  </option>

                  <option value="Diligência">
                    Diligência
                  </option>

                  <option value="Decisão">
                    Decisão
                  </option>

                  <option value="Observação">
                    Observação
                  </option>

                </select>

              </label>


              <label className="corregedoria-full-field">

                <span>
                  Título *
                </span>


                <input
                  value={
                    andamentoTitulo
                  }
                  onChange={(
                    event
                  ) =>
                    setAndamentoTitulo(
                      event.target.value
                    )
                  }
                />

              </label>


              <label className="corregedoria-full-field">

                <span>
                  Descrição
                </span>


                <textarea
                  rows={5}
                  value={
                    andamentoDescricao
                  }
                  onChange={(
                    event
                  ) =>
                    setAndamentoDescricao(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="corregedoria-modal-actions">


                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalAndamento(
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
                    adicionarAndamento
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Salvando..."
                      : "Adicionar"
                  }

                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          ADICIONAR PROVA
      ===================================== */}

      {
        modalProva &&
        casoSelecionado && (

          <div className="corregedoria-modal-overlay corregedoria-modal-overlay-front">


            <div className="corregedoria-modal corregedoria-small-modal">


              <button
                type="button"
                className="corregedoria-modal-close"
                onClick={() =>
                  setModalProva(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="corregedoria-modal-label">

                PROVA / ANEXO

              </span>


              <h2>
                Adicionar prova
              </h2>


              <div className="corregedoria-proof-tabs">


                <button
                  type="button"
                  className={
                    provaModo ===
                    "arquivo"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setProvaModo(
                      "arquivo"
                    )
                  }
                >

                  <Upload
                    size={15}
                  />

                  Arquivo

                </button>


                <button
                  type="button"
                  className={
                    provaModo ===
                    "link"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setProvaModo(
                      "link"
                    )
                  }
                >

                  <Link2
                    size={15}
                  />

                  Link

                </button>

              </div>


              {
                provaModo ===
                "arquivo" ? (

                  <label className="corregedoria-file-field">

                    <Upload
                      size={27}
                    />


                    <strong>
                      Selecionar arquivo
                    </strong>


                    <span>
                      JPG, PNG, WEBP ou PDF • até 10 MB
                    </span>


                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={(
                        event
                      ) =>
                        setProvaArquivo(
                          event.target.files
                            ? event.target.files[0]
                            : null
                        )
                      }
                    />


                    {
                      provaArquivo && (

                        <small>

                          {
                            provaArquivo.name
                          }

                        </small>

                      )
                    }

                  </label>

                ) : (

                  <label className="corregedoria-full-field">

                    <span>
                      Link da prova *
                    </span>


                    <input
                      type="url"
                      value={
                        provaLink
                      }
                      onChange={(
                        event
                      ) =>
                        setProvaLink(
                          event.target.value
                        )
                      }
                      placeholder="https://..."
                    />

                  </label>

                )
              }


              <label className="corregedoria-full-field">

                <span>
                  Descrição
                </span>


                <textarea
                  rows={4}
                  value={
                    provaDescricao
                  }
                  onChange={(
                    event
                  ) =>
                    setProvaDescricao(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="corregedoria-modal-actions">


                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalProva(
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
                    adicionarProva
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Enviando..."
                      : "Adicionar prova"
                  }

                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          CONCLUIR CASO
      ===================================== */}

      {
        modalConclusao &&
        casoSelecionado && (

          <div className="corregedoria-modal-overlay corregedoria-modal-overlay-front">


            <div className="corregedoria-modal corregedoria-small-modal">


              <button
                type="button"
                className="corregedoria-modal-close"
                onClick={() =>
                  setModalConclusao(
                    false
                  )
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="corregedoria-modal-label">

                DECISÃO FINAL

              </span>


              <h2>
                Concluir processo
              </h2>


              <label className="corregedoria-full-field">

                <span>
                  Resultado
                </span>


                <select
                  value={
                    resultado
                  }
                  onChange={(
                    event
                  ) =>
                    setResultado(
                      event.target.value
                    )
                  }
                >

                  <option value="Arquivado">
                    Arquivado
                  </option>

                  <option value="Absolvido">
                    Absolvido
                  </option>

                  <option value="Advertência">
                    Advertência
                  </option>

                  <option value="Suspensão">
                    Suspensão
                  </option>

                  <option value="Rebaixamento">
                    Rebaixamento
                  </option>

                  <option value="Exoneração">
                    Exoneração
                  </option>

                  <option value="Encaminhado">
                    Encaminhado
                  </option>

                </select>

              </label>


              <label className="corregedoria-full-field">

                <span>
                  Decisão final *
                </span>


                <textarea
                  rows={7}
                  value={
                    decisaoFinal
                  }
                  onChange={(
                    event
                  ) =>
                    setDecisaoFinal(
                      event.target.value
                    )
                  }
                />

              </label>


              <div className="corregedoria-modal-actions">


                <button
                  type="button"
                  className="secondary"
                  onClick={() =>
                    setModalConclusao(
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
                    concluirCaso
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Concluindo..."
                      : "Concluir processo"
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


export default Corregedoria