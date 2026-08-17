import API_URL from "../config/api"
import {
  useEffect,
  useState,
} from "react"

import {
  useNavigate,
} from "react-router-dom"

import {
  Bell,
  BookOpen,
  ChevronRight,
  ClipboardList,
  Gauge,
  GraduationCap,
  History,
  LogOut,
  Search,
  Shield,
  ShieldAlert,
  Target,
  User,
  UserRoundCog,
  Users,
  FileText,
  Scale,
} from "lucide-react"

import brasao from "../assets/brasao-pmce.png"

import "./Painel.css"


/* =========================================
   TIPOS
========================================= */

type DiscordUser = {
  id: string
  username: string
  globalName: string | null
  avatar: string | null
}


type PerfilPolicial = {
  discord_id: string

  qra: string | null
  rg: string | null

  patente: string | null
  subdivisao: string | null

  situacao: string
}


type ResumoDashboard = {
  totalEfetivo: number
  policiaisAtivos: number
  ausenciasPendentes: number
  subdivisoes: number
}


type Atividade = {
  id: number

  tipo: string

  titulo: string

  descricao: string | null

  usuario_id: string | null
  usuario_nome: string | null

  criado_em: string
}


function Painel() {

  const navigate =
    useNavigate()


  /* =========================================
     USUÁRIO
  ========================================= */

  const [
    user,
    setUser,
  ] = useState<DiscordUser | null>(
    null
  )


  /* =========================================
     PERFIL
  ========================================= */

  const [
    perfil,
    setPerfil,
  ] = useState<PerfilPolicial | null>(
    null
  )


  /* =========================================
     ATIVIDADES
  ========================================= */

  const [
    atividades,
    setAtividades,
  ] = useState<Atividade[]>(
    []
  )


  /* =========================================
     RESUMO
  ========================================= */

  const [
    resumo,
    setResumo,
  ] = useState<ResumoDashboard>({
    totalEfetivo: 0,

    policiaisAtivos: 0,

    ausenciasPendentes: 0,

    subdivisoes: 0,
  })


  /* =========================================
     LOADING
  ========================================= */

  const [
    loading,
    setLoading,
  ] = useState(true)


  /* =========================================
     PERMISSÕES
  ========================================= */

  const [
    podeGerenciarAusencias,
    setPodeGerenciarAusencias,
  ] = useState(false)


  const [
    podeGerenciarEfetivo,
    setPodeGerenciarEfetivo,
  ] = useState(false)


  const [
    podeGerenciarCursos,
    setPodeGerenciarCursos,
  ] = useState(false)

  const [
  podeGerenciarEditais,
  setPodeGerenciarEditais,
] = useState(false)

const [
  podeGerenciarCorregedoria,
  setPodeGerenciarCorregedoria,
] = useState(false)


  /* =========================================
     HISTÓRICO
  ========================================= */

  const [
    modalHistorico,
    setModalHistorico,
  ] = useState(false)


  const [
    buscaHistorico,
    setBuscaHistorico,
  ] = useState("")


  const [
    filtroHistorico,
    setFiltroHistorico,
  ] = useState("Todos")


  /* =========================================
     CARREGAR PAINEL
  ========================================= */

  useEffect(
    () => {

      let componenteAtivo =
        true


      async function carregarPainel() {

        try {

          /* =================================
             AUTENTICAÇÃO / PERMISSÕES
          ================================= */

          const authResponse =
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
            !authResponse.ok
          ) {

            if (
              componenteAtivo
            ) {

              navigate(
                "/login"
              )

            }

            return
          }


          const authData =
            await authResponse.json()


          if (
            !componenteAtivo
          ) {
            return
          }


          setUser(
            authData.user
          )

          if (
  authData.permissions
    ?.policial !== true
) {
  navigate(
    "/editais"
  )

  return
}


          const permissoes =
            authData.permissions ||
            {}


          if (
            permissoes
              .gerenciarAusencias ===
            true
          ) {

            setPodeGerenciarAusencias(
              true
            )

          }


          if (
            permissoes
              .gerenciarEfetivo ===
            true
          ) {

            setPodeGerenciarEfetivo(
              true
            )

          }


          if (
            permissoes
              .gerenciarCursos ===
            true
          ) {

            setPodeGerenciarCursos(
              true
            )

          }

          if (
  permissoes
    .gerenciarEditais ===
  true
) {
  setPodeGerenciarEditais(
    true
  )
}

if (
  permissoes
    .gerenciarCorregedoria ===
  true
) {
  setPodeGerenciarCorregedoria(
    true
  )
}


          /* =================================
             PERFIL
          ================================= */

          try {

            const perfilResponse =
              await fetch(
                `${API_URL}/api/perfil`,
                {
                  credentials:
                    "include",

                  cache:
                    "no-store",
                }
              )


            if (
              perfilResponse.ok
            ) {

              const perfilData =
                await perfilResponse.json()


              if (
                componenteAtivo
              ) {

                setPerfil(
                  perfilData
                )

              }

            }

          } catch (error) {

            console.error(
              "Erro ao carregar perfil:",
              error
            )

          }


          /* =================================
             RESUMO
          ================================= */

          try {

            const resumoResponse =
              await fetch(
                `${API_URL}/api/dashboard/resumo`,
                {
                  credentials:
                    "include",

                  cache:
                    "no-store",
                }
              )


            if (
              resumoResponse.ok
            ) {

              const resumoData =
                await resumoResponse.json()


              if (
                componenteAtivo
              ) {

                setResumo(
                  resumoData
                )

              }

            }

          } catch (error) {

            console.error(
              "Erro ao carregar resumo:",
              error
            )

          }


          /* =================================
             ATIVIDADES
          ================================= */

          try {

            const atividadesResponse =
              await fetch(
                `${API_URL}/api/dashboard/atividades`,
                {
                  credentials:
                    "include",

                  cache:
                    "no-store",
                }
              )


            if (
              atividadesResponse.ok
            ) {

              const atividadesData =
                await atividadesResponse.json()


              if (
                componenteAtivo
              ) {

                setAtividades(
                  atividadesData
                )

              }

            }

          } catch (error) {

            console.error(
              "Erro ao carregar atividades:",
              error
            )

          }


        } catch (error) {

          console.error(
            "Erro ao carregar painel:",
            error
          )


        } finally {

          if (
            componenteAtivo
          ) {

            setLoading(
              false
            )

          }

        }

      }


      carregarPainel()


      return () => {

        componenteAtivo =
          false

      }

    },
    [
      navigate,
    ]
  )


  /* =========================================
     LOGOUT
  ========================================= */

  async function logout() {

    try {

      await fetch(
        `${API_URL}/auth/logout`,
        {
          method:
            "POST",

          credentials:
            "include",
        }
      )

    } catch (error) {

      console.error(
        "Erro ao sair:",
        error
      )

    }


    navigate(
      "/login"
    )

  }


  /* =========================================
     FORMATAR DATA
  ========================================= */

  function formatarDataAtividade(
    data: string
  ) {

    if (
      !data
    ) {
      return ""
    }


    const valor =
      data.includes(
        "T"
      )
        ? data
        : `${data.replace(
            " ",
            "T"
          )}Z`


    const date =
      new Date(
        valor
      )


    if (
      Number.isNaN(
        date.getTime()
      )
    ) {

      return ""

    }


    return date.toLocaleString(
      "pt-BR",
      {
        day:
          "2-digit",

        month:
          "2-digit",

        hour:
          "2-digit",

        minute:
          "2-digit",
      }
    )

  }


  /* =========================================
     ÍCONE DAS ATIVIDADES
  ========================================= */

  function iconeAtividade(
    tipo: string
  ) {

    const tipoNormalizado =
      String(
        tipo ||
        ""
      ).toLowerCase()


    if (
      tipoNormalizado.includes(
        "curso"
      )
    ) {

      return (
        <GraduationCap
          size={17}
        />
      )

    }


    if (
      tipoNormalizado.includes(
        "ausencia"
      )
    ) {

      return (
        <History
          size={17}
        />
      )

    }


    if (
      tipoNormalizado.includes(
        "apreensao"
      )
    ) {

      return (
        <ClipboardList
          size={17}
        />
      )

    }


    if (
      tipoNormalizado.includes(
        "procurado"
      )
    ) {

      return (
        <Target
          size={17}
        />
      )

    }


    if (
      tipoNormalizado.includes(
        "punicao"
      )
    ) {

      return (
        <ShieldAlert
          size={17}
        />
      )

    }


    if (
      tipoNormalizado.includes(
        "efetivo"
      )
    ) {

      return (
        <Users
          size={17}
        />
      )

    }


    return (
      <Shield
        size={17}
      />
    )

  }


  /* =========================================
     HISTÓRICO FILTRADO
  ========================================= */

  const atividadesHistorico =
    atividades.filter(
      (
        atividade
      ) => {

        const busca =
          buscaHistorico
            .trim()
            .toLowerCase()


        const tipo =
          String(
            atividade.tipo ||
            ""
          ).toLowerCase()


        const combinaBusca =
          !busca ||

          atividade.titulo
            .toLowerCase()
            .includes(
              busca
            ) ||

          atividade.descricao
            ?.toLowerCase()
            .includes(
              busca
            ) ||

          atividade.usuario_nome
            ?.toLowerCase()
            .includes(
              busca
            )


        let combinaFiltro =
          true


        if (
          filtroHistorico ===
          "Cursos"
        ) {

          combinaFiltro =
            tipo.includes(
              "curso"
            )

        }


        if (
          filtroHistorico ===
          "Efetivo"
        ) {

          combinaFiltro =
            tipo.includes(
              "efetivo"
            )

        }


        if (
          filtroHistorico ===
          "Ausências"
        ) {

          combinaFiltro =
            tipo.includes(
              "ausencia"
            )

        }


        if (
          filtroHistorico ===
          "Punições"
        ) {

          combinaFiltro =
            tipo.includes(
              "punicao"
            )

        }


        if (
          filtroHistorico ===
          "Apreensões"
        ) {

          combinaFiltro =
            tipo.includes(
              "apreensao"
            )

        }


        if (
          filtroHistorico ===
          "Procurados"
        ) {

          combinaFiltro =
            tipo.includes(
              "procurado"
            )

        }


        return (
          combinaBusca &&
          combinaFiltro
        )

      }
    )


  /* =========================================
     LOADING
  ========================================= */

  if (
    loading
  ) {

    return (

      <main
        style={{
          minHeight:
            "100vh",

          display:
            "flex",

          alignItems:
            "center",

          justifyContent:
            "center",

          background:
            "#f5f7fb",

          color:
            "#667085",
        }}
      >

        Carregando painel...

      </main>

    )

  }


  if (
    !user
  ) {

    return null

  }


  const nome =
    user.globalName ||
    user.username


  return (

    <div className="painel-page">


      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside className="painel-sidebar">


        {/* LOGO */}

        <div className="sidebar-brand">

          <img
            src={
              brasao
            }
            alt="Brasão da corporação"
          />


          <div className="sidebar-brand-text">

            <strong>
              PMCE
            </strong>

            <span>
              Corporação
            </span>

          </div>

        </div>


        {/* =================================
            NAVEGAÇÃO
        ================================= */}

        <nav className="sidebar-nav">


          <button
            className="sidebar-link active"
            type="button"
            onClick={() =>
              navigate(
                "/painel"
              )
            }
          >

            <Gauge
              size={18}
            />

            Dashboard

          </button>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/perfil"
              )
            }
          >

            <User
              size={18}
            />

            Meu Perfil

          </button>


          {/* =================================
              MEU SERVIÇO
          ================================= */}

          <span className="sidebar-section-title">

            Meu Serviço

          </span>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/ausencias"
              )
            }
          >

            <History
              size={18}
            />

            Ausências

          </button>


          {/* =================================
              CORPORAÇÃO
          ================================= */}

          <span className="sidebar-section-title">

            Corporação

          </span>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/efetivo"
              )
            }
          >

            <Users
              size={18}
            />

            Efetivo

          </button>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/punicoes"
              )
            }
          >

            <ShieldAlert
              size={18}
            />

            Punições

          </button>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/cursos"
              )
            }
          >

            <BookOpen
              size={18}
            />

            Cursos

          </button>


          {/* =================================
              OPERACIONAL
          ================================= */}

          <span className="sidebar-section-title">

            Operacional

          </span>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/apreensoes"
              )
            }
          >

            <ClipboardList
              size={18}
            />

            Apreensões

          </button>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/procurados"
              )
            }
          >

            <Target
              size={18}
            />

            Procurados

          </button>


          <button
            className="sidebar-link"
            type="button"
            onClick={() =>
              navigate(
                "/painel/consulta"
              )
            }
          >

            <Search
              size={18}
            />

            Central de Consulta

          </button>


          {/* =================================
              ADMINISTRAÇÃO
          ================================= */}

          {(
  podeGerenciarAusencias ||
  podeGerenciarEfetivo ||
  podeGerenciarCursos ||
  podeGerenciarEditais ||
  podeGerenciarCorregedoria
) && (

            <>

              <span className="sidebar-section-title sidebar-admin-title">

                Administração

              </span>


              {
                podeGerenciarEfetivo && (

                  <button
                    className="sidebar-link sidebar-admin-link"
                    type="button"
                    onClick={() =>
                      navigate(
                        "/painel/admin/efetivo"
                      )
                    }
                  >

                    <Users
                      size={18}
                    />

                    Gestão de Efetivo

                  </button>

                )
              }


              {
                podeGerenciarAusencias && (

                  <button
                    className="sidebar-link sidebar-admin-link"
                    type="button"
                    onClick={() =>
                      navigate(
                        "/painel/ausencias/analise"
                      )
                    }
                  >

                    <ShieldAlert
                      size={18}
                    />

                    Analisar Ausências

                  </button>

                )
              }


              {
                podeGerenciarCursos && (

                  <button
                    className="sidebar-link sidebar-admin-link"
                    type="button"
                    onClick={() =>
                      navigate(
                        "/painel/admin/cursos"
                      )
                    }
                  >

                    <GraduationCap
                      size={18}
                    />

                    Gestão de Cursos

                  </button>

                )
              }

              {
  podeGerenciarEditais && (

    <button
      className="sidebar-link sidebar-admin-link"
      type="button"
      onClick={() =>
        navigate(
          "/painel/admin/editais"
        )
      }
    >

      <FileText
        size={18}
      />

      Gestão de Editais

    </button>

  )
}

{
  podeGerenciarCorregedoria && (

    <button
      className="sidebar-link sidebar-admin-link"
      type="button"
      onClick={() =>
        navigate(
          "/painel/corregedoria"
        )
      }
    >

      <Scale
        size={18}
      />

      Corregedoria

    </button>

  )
}

            </>

          )}

        </nav>


        {/* =================================
            USUÁRIO
        ================================= */}

        <div className="sidebar-user">


          {
            user.avatar ? (

              <img
                src={
                  user.avatar
                }
                alt={
                  nome
                }
              />

            ) : (

              <div className="sidebar-user-avatar">

                {
                  nome
                    .charAt(0)
                    .toUpperCase()
                }

              </div>

            )
          }


          <div className="sidebar-user-info">

            <strong>

              {
                perfil?.qra ||
                nome
              }

            </strong>


            <span>

              {
                perfil?.patente ||
                "Membro"
              }

            </span>

          </div>


          <button
            className="sidebar-logout"
            type="button"
            onClick={
              logout
            }
            title="Sair"
          >

            <LogOut
              size={17}
            />

          </button>

        </div>

      </aside>


      {/* =====================================
          CONTEÚDO
      ===================================== */}

      <div className="painel-content">


        {/* HEADER */}

        <header className="painel-header">

          <div className="painel-header-left">

            <h1>
              Dashboard
            </h1>

            <p>
              Sistema Operacional da Corporação
            </p>

          </div>


          <div className="painel-header-actions">

            <button
              className="header-icon-button"
              type="button"
            >

              <Bell
                size={18}
              />

            </button>


            <button
              className="header-icon-button"
              type="button"
              onClick={() =>
                navigate(
                  "/painel/perfil"
                )
              }
            >

              <UserRoundCog
                size={18}
              />

            </button>

          </div>

        </header>


        {/* =================================
            DASHBOARD
        ================================= */}

        <main className="dashboard">


          {/* BEM-VINDO */}

          <div className="dashboard-welcome">

            <div>

              <span>
                PAINEL OPERACIONAL
              </span>


              <h2>

                Bem-vindo,{" "}

                {
                  perfil?.qra ||
                  nome
                }.

              </h2>


              <p>
                Acompanhe informações,
                registros e atividades
                operacionais da corporação.
              </p>

            </div>


            <div className="dashboard-date">

              Sistema fictício para MTA

            </div>

          </div>


          {/* =================================
              CARDS
          ================================= */}

          <div className="dashboard-cards">


            <article className="dashboard-card">

              <div className="dashboard-card-top">

                <div className="dashboard-card-icon">

                  <Users
                    size={20}
                  />

                </div>


                <span className="dashboard-card-status">

                  EFETIVO

                </span>

              </div>


              <h3>

                {
                  resumo.totalEfetivo
                }

              </h3>


              <p>
                Membros no efetivo
              </p>

            </article>

            <article className="dashboard-card">

  <div className="dashboard-card-top">

    <div className="dashboard-card-icon">
      <Shield size={20} />
    </div>

    <span className="dashboard-card-status">
      UNIDADES
    </span>

  </div>

  <h3>
    {resumo.subdivisoes}
  </h3>

  <p>
    Subdivisões em uso
  </p>

</article>


            <article className="dashboard-card">

              <div className="dashboard-card-top">

                <div className="dashboard-card-icon">

                  <Shield
                    size={20}
                  />

                </div>


                <span className="dashboard-card-status">

                  ATIVOS

                </span>

              </div>


              <h3>

                {
                  resumo.policiaisAtivos
                }

              </h3>


              <p>
                Policiais ativos
              </p>

            </article>


            <article className="dashboard-card">

              <div className="dashboard-card-top">

                <div className="dashboard-card-icon">

                  <History
                    size={20}
                  />

                </div>


                <span className="dashboard-card-status">

                  PENDENTES

                </span>

              </div>


              <h3>

                {
                  resumo.ausenciasPendentes
                }

              </h3>


              <p>
                Ausências em análise
              </p>

            </article>

          </div>


          {/* =================================
              ÁREA INFERIOR
          ================================= */}

          <div className="dashboard-grid">


            {/* =================================
                ATIVIDADES RECENTES
            ================================= */}

            <section className="dashboard-panel">

              <div className="dashboard-panel-header">

                <h3>
                  Atividades recentes
                </h3>


                <button
                  type="button"
                  className="dashboard-history-button"
                  onClick={() =>
                    setModalHistorico(
                      true
                    )
                  }
                >

                  Ver histórico

                  <ChevronRight
                    size={14}
                  />

                </button>

              </div>


              <div className="activity-list">


                {
                  atividades.length ===
                  0 ? (

                    <div
                      style={{
                        padding:
                          "30px",

                        textAlign:
                          "center",

                        color:
                          "#98a2b3",

                        fontSize:
                          "11px",
                      }}
                    >

                      Nenhuma atividade recente.

                    </div>

                  ) : (

                    atividades
                      .slice(
                        0,
                        5
                      )
                      .map(
                        (
                          atividade
                        ) => (

                          <div
                            className="activity-item"
                            key={
                              atividade.id
                            }
                          >

                            <div className="activity-icon">

                              {
                                iconeAtividade(
                                  atividade.tipo
                                )
                              }

                            </div>


                            <div className="activity-info">

                              <strong>

                                {
                                  atividade.titulo
                                }

                              </strong>


                              <p>

                                {
                                  atividade.descricao ||
                                  "Atividade registrada no sistema."
                                }

                              </p>

                            </div>


                            <span className="activity-time">

                              {
                                formatarDataAtividade(
                                  atividade.criado_em
                                )
                              }

                            </span>

                          </div>

                        )
                      )

                  )
                }

              </div>

            </section>


            {/* =================================
                MEU PERFIL
            ================================= */}

            <section className="dashboard-panel">

              <div
                className="dashboard-panel-header profile-header-clickable"
                onClick={() =>
                  navigate(
                    "/painel/perfil"
                  )
                }
              >

                <h3>
                  Meu perfil
                </h3>

                <ChevronRight
                  size={16}
                />

              </div>


              <div className="profile-summary">


                {
                  user.avatar ? (

                    <img
                      src={
                        user.avatar
                      }
                      alt={
                        nome
                      }
                    />

                  ) : (

                    <div className="profile-summary-avatar">

                      {
                        nome
                          .charAt(0)
                          .toUpperCase()
                      }

                    </div>

                  )
                }


                <h4>

                  {
                    perfil?.qra ||
                    nome
                  }

                </h4>


                <span>

                  @
                  {
                    user.username
                  }

                </span>


                <div className="profile-details">


                  <div className="profile-detail">

                    <span>
                      RG
                    </span>

                    <strong>

                      {
                        perfil?.rg ||
                        "Não definido"
                      }

                    </strong>

                  </div>


                  <div className="profile-detail">

                    <span>
                      Patente
                    </span>

                    <strong>

                      {
                        perfil?.patente ||
                        "Não definida"
                      }

                    </strong>

                  </div>


                  <div className="profile-detail">

                    <span>
                      Subdivisão
                    </span>

                    <strong>

                      {
                        perfil?.subdivisao ||
                        "Sem subdivisão"
                      }

                    </strong>

                  </div>

                </div>

              </div>

            </section>

          </div>

        </main>

      </div>


      {/* =====================================
          MODAL HISTÓRICO
      ===================================== */}

      {
        modalHistorico && (

          <div
            className="history-modal-overlay"
            onClick={() =>
              setModalHistorico(
                false
              )
            }
          >

            <div
              className="history-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >


              {/* FECHAR */}

              <button
                type="button"
                className="history-modal-close"
                onClick={() =>
                  setModalHistorico(
                    false
                  )
                }
              >

                ×

              </button>


              {/* =================================
                  HEADER
              ================================= */}

              <div className="history-modal-header">

                <div>

                  <span>
                    SISTEMA
                  </span>


                  <h2>
                    Histórico de atividades
                  </h2>


                  <p>
                    Consulte os registros
                    realizados no sistema.
                  </p>

                </div>

              </div>


              {/* =================================
                  FILTROS
              ================================= */}

              <div className="history-modal-filters">


                <div className="history-modal-search">

                  <Search
                    size={17}
                  />


                  <input
                    type="text"
                    value={
                      buscaHistorico
                    }
                    onChange={(
                      event
                    ) =>
                      setBuscaHistorico(
                        event.target.value
                      )
                    }
                    placeholder="Buscar atividade, usuário..."
                  />

                </div>


                <select
                  value={
                    filtroHistorico
                  }
                  onChange={(
                    event
                  ) =>
                    setFiltroHistorico(
                      event.target.value
                    )
                  }
                >

                  <option value="Todos">
                    Todos os tipos
                  </option>

                  <option value="Efetivo">
                    Efetivo
                  </option>

                  <option value="Cursos">
                    Cursos
                  </option>

                  <option value="Ausências">
                    Ausências
                  </option>

                  <option value="Punições">
                    Punições
                  </option>

                  <option value="Apreensões">
                    Apreensões
                  </option>

                  <option value="Procurados">
                    Procurados
                  </option>

                </select>

              </div>


              {/* =================================
                  LISTA
              ================================= */}

              <div className="history-modal-list">


                {
                  atividadesHistorico.length ===
                  0 ? (

                    <div className="history-modal-empty">

                      <History
                        size={30}
                      />


                      <strong>
                        Nenhuma atividade encontrada
                      </strong>


                      <p>
                        Nenhum registro corresponde
                        aos filtros selecionados.
                      </p>

                    </div>

                  ) : (

                    atividadesHistorico.map(
                      (
                        atividade
                      ) => (

                        <div
                          className="history-modal-item"
                          key={
                            atividade.id
                          }
                        >

                          <div className="history-modal-item-icon">

                            {
                              iconeAtividade(
                                atividade.tipo
                              )
                            }

                          </div>


                          <div className="history-modal-item-content">

                            <div className="history-modal-item-top">

                              <strong>

                                {
                                  atividade.titulo
                                }

                              </strong>


                              <span>

                                {
                                  formatarDataAtividade(
                                    atividade.criado_em
                                  )
                                }

                              </span>

                            </div>


                            <p>

                              {
                                atividade.descricao ||
                                "Atividade registrada no sistema."
                              }

                            </p>


                            {
                              atividade.usuario_nome && (

                                <small>

                                  Responsável:{" "}

                                  {
                                    atividade.usuario_nome
                                  }

                                </small>

                              )
                            }

                          </div>

                        </div>

                      )
                    )

                  )
                }

              </div>

            </div>

          </div>

        )
      }

    </div>

  )

}


export default Painel