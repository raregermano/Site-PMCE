import API_URL from "../config/api"
import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  Link,
} from "react-router-dom"

import {
  ArrowLeft,
  Search,
  Shield,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react"

import "./Efetivo.css"


type UsuarioDiscord = {
  discordId: string
  nome: string
  username: string
  avatar: string | null
}


type Policial = {
  id: number

  discord_id: string

  qra: string | null
  rg: string | null

  patente: string | null
  subdivisao: string | null

  situacao: string

  criado_em: string
  atualizado_em: string

  usuario: UsuarioDiscord
}


function Efetivo() {

  const [
    policiais,
    setPoliciais,
  ] = useState<Policial[]>([])

  const [
    carregando,
    setCarregando,
  ] = useState(true)

  const [
    busca,
    setBusca,
  ] = useState("")

  const [
    filtroSituacao,
    setFiltroSituacao,
  ] = useState("Todos")


  /* =========================================
     CARREGAR EFETIVO
  ========================================= */

  async function carregarEfetivo() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/efetivo`,
          {
            credentials:
              "include",
          }
        )

      if (
        !response.ok
      ) {

        console.error(
          "Erro ao carregar efetivo."
        )

        return
      }

      const data =
        await response.json()

      setPoliciais(
        data
      )

    } catch (error) {

      console.error(
        "Erro ao carregar efetivo:",
        error
      )

    } finally {

      setCarregando(
        false
      )

    }
  }


  useEffect(
    () => {
      carregarEfetivo()
    },
    []
  )


  /* =========================================
     RESUMO
  ========================================= */

  const total =
    policiais.length

  const ativos =
    policiais.filter(
      (item) =>
        item.situacao ===
        "Ativo"
    ).length

  const ausentes =
    policiais.filter(
      (item) =>
        item.situacao ===
        "Ausente"
    ).length

  const afastados =
    policiais.filter(
      (item) =>
        item.situacao ===
        "Afastado"
    ).length


  /* =========================================
     FILTROS
  ========================================= */

  const policiaisFiltrados =
    useMemo(
      () => {

        const texto =
          busca
            .trim()
            .toLowerCase()

        return policiais.filter(
          (policial) => {

            const combinaBusca =
              !texto ||

              policial.qra
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              policial.rg
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              policial.patente
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              policial.subdivisao
                ?.toLowerCase()
                .includes(
                  texto
                ) ||

              policial.usuario
                ?.username
                ?.toLowerCase()
                .includes(
                  texto
                )

            const combinaSituacao =
              filtroSituacao ===
                "Todos" ||

              policial.situacao ===
                filtroSituacao

            return (
              combinaBusca &&
              combinaSituacao
            )
          }
        )

      },
      [
        busca,
        filtroSituacao,
        policiais,
      ]
    )


  /* =========================================
     CLASSE DA SITUAÇÃO
  ========================================= */

  function classeSituacao(
    situacao: string
  ) {

    return `efetivo-status efetivo-status-${situacao
      .toLowerCase()}`
  }


  /* =========================================
     INICIAL
  ========================================= */

  function inicialPolicial(
    policial: Policial
  ) {

    const valor =
      policial.qra ||
      policial.usuario?.nome ||
      "P"

    return valor
      .charAt(0)
      .toUpperCase()
  }


  return (

    <main className="efetivo-page">


      {/* =====================================
          VOLTAR
      ===================================== */}

      <Link
        to="/painel"
        className="efetivo-back"
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      <div className="efetivo-container">


        {/* =====================================
            HEADER
        ===================================== */}

        <header className="efetivo-header">

          <div>

            <span>
              CORPORAÇÃO
            </span>

            <h1>
              Efetivo
            </h1>

            <p>
              Consulte os membros cadastrados
              no efetivo da corporação.
            </p>

          </div>

        </header>


        {/* =====================================
            RESUMO
        ===================================== */}

        <section className="efetivo-summary">


          {/* TOTAL */}

          <article className="efetivo-summary-card">

            <div className="efetivo-summary-icon">

              <Users
                size={23}
              />

            </div>


            <div>

              <strong>
                {total}
              </strong>

              <span>
                Efetivo total
              </span>

            </div>

          </article>


          {/* ATIVOS */}

          <article className="efetivo-summary-card">

            <div className="efetivo-summary-icon">

              <UserCheck
                size={23}
              />

            </div>


            <div>

              <strong>
                {ativos}
              </strong>

              <span>
                Policiais ativos
              </span>

            </div>

          </article>


          {/* AUSENTES */}

          <article className="efetivo-summary-card">

            <div className="efetivo-summary-icon">

              <UserMinus
                size={23}
              />

            </div>


            <div>

              <strong>
                {ausentes}
              </strong>

              <span>
                Ausentes
              </span>

            </div>

          </article>


          {/* AFASTADOS */}

          <article className="efetivo-summary-card">

            <div className="efetivo-summary-icon">

              <Shield
                size={23}
              />

            </div>


            <div>

              <strong>
                {afastados}
              </strong>

              <span>
                Afastados
              </span>

            </div>

          </article>

        </section>


        {/* =====================================
            PAINEL
        ===================================== */}

        <section className="efetivo-panel">


          {/* HEADER DA LISTA */}

          <div className="efetivo-panel-header">

            <div>

              <h2>
                Membros da corporação
              </h2>

              <p>
                {
                  policiaisFiltrados.length
                }{" "}
                membro(s) encontrado(s)
              </p>

            </div>


            <div className="efetivo-filters">


              {/* BUSCA */}

              <div className="efetivo-search">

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
                  placeholder="Buscar por QRA, RG, patente..."
                />

              </div>


              {/* SITUAÇÃO */}

              <select
                className="efetivo-select"
                value={
                  filtroSituacao
                }
                onChange={(
                  event
                ) =>
                  setFiltroSituacao(
                    event.target.value
                  )
                }
              >

                <option value="Todos">
                  Todas as situações
                </option>

                <option value="Ativo">
                  Ativos
                </option>

                <option value="Ausente">
                  Ausentes
                </option>

                <option value="Afastado">
                  Afastados
                </option>

                <option value="Inativo">
                  Inativos
                </option>

              </select>

            </div>

          </div>


          {/* =====================================
              CONTEÚDO
          ===================================== */}

          {
            carregando ? (

              <div className="efetivo-empty">

                Carregando efetivo...

              </div>

            ) : policiaisFiltrados.length ===
              0 ? (

              <div className="efetivo-empty">

                <Users
                  size={31}
                />

                <strong>
                  Nenhum policial encontrado
                </strong>

                <p>
                  Nenhum membro corresponde
                  aos filtros selecionados.
                </p>

              </div>

            ) : (

              <div className="efetivo-grid">

                {
                  policiaisFiltrados.map(
                    (
                      policial
                    ) => (

                      <article
                        className="efetivo-card"
                        key={
                          policial.id
                        }
                      >


                        {/* =================================
                            TOPO
                        ================================= */}

                        <div className="efetivo-card-top">


                          {/* AVATAR */}

                          {
                            policial.usuario
                              ?.avatar ? (

                              <img
                                src={
                                  policial
                                    .usuario
                                    .avatar
                                }
                                alt={
                                  policial.qra ||
                                  policial
                                    .usuario
                                    .nome
                                }
                                className="efetivo-avatar"
                              />

                            ) : (

                              <div className="efetivo-avatar-placeholder">

                                {
                                  inicialPolicial(
                                    policial
                                  )
                                }

                              </div>

                            )
                          }


                          {/* STATUS */}

                          <span
                            className={
                              classeSituacao(
                                policial.situacao
                              )
                            }
                          >

                            <span className="efetivo-status-dot" />

                            {
                              policial.situacao
                            }

                          </span>

                        </div>


                        {/* =================================
                            IDENTIFICAÇÃO
                        ================================= */}

                        <div className="efetivo-card-identity">

                          <h3>

                            {
                              policial.qra ||
                              policial.usuario
                                ?.nome ||
                              "QRA não definido"
                            }

                          </h3>


                          <span>

                            @
                            {
                              policial.usuario
                                ?.username ||
                              "discord"
                            }

                          </span>

                        </div>


                        {/* =================================
                            DADOS
                        ================================= */}

                        <div className="efetivo-card-details">


                          {/* RG */}

                          <div>

                            <span>
                              RG / ID
                            </span>

                            <strong>

                              {
                                policial.rg ||
                                "Não definido"
                              }

                            </strong>

                          </div>


                          {/* PATENTE */}

                          <div>

                            <span>
                              Patente
                            </span>

                            <strong>

                              {
                                policial.patente ||
                                "Não definida"
                              }

                            </strong>

                          </div>


                          {/* SUBDIVISÃO */}

                          <div>

                            <span>
                              Subdivisão
                            </span>

                            <strong>

                              {
                                policial.subdivisao ||
                                "Sem subdivisão"
                              }

                            </strong>

                          </div>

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

    </main>

  )
}


export default Efetivo