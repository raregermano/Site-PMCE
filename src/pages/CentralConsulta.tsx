import API_URL from "../config/api"
import {
  useState,
} from "react"

import {
  Link,
} from "react-router-dom"

import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  ClipboardList,
  Search,
  ShieldAlert,
  UserSearch,
} from "lucide-react"

import "./CentralConsulta.css"


type Procurado = {
  id: number

  protocolo: string

  nome: string
  rg: string | null

  motivo: string
  prioridade: string

  observacoes: string | null

  foto: string | null

  status: string

  criado_em: string
}


type Apreensao = {
  id: number

  protocolo: string

  responsavel_nome: string

  suspeito_nome: string | null
  suspeito_rg: string | null

  local: string
  tipo: string

  itens: string

  foto_individuo: string | null
  foto_inventario: string | null

  status: string

  criado_em: string
}


type ConsultaResponse = {
  termo: string

  encontrado: boolean

  procurado:
    Procurado | null

  procurados:
    Procurado[]

  apreensoes:
    Apreensao[]

  resumo: {
    totalProcurados: number
    procuradosAtivos: number
    totalApreensoes: number
  }
}


function CentralConsulta() {

  const [
    termo,
    setTermo,
  ] = useState("")

  const [
    resultado,
    setResultado,
  ] = useState<ConsultaResponse | null>(
    null
  )

  const [
    consultando,
    setConsultando,
  ] = useState(false)

  const [
    erro,
    setErro,
  ] = useState("")


  /* =========================================
     DATA
  ========================================= */

  function formatarData(
    data: string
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
        day: "2-digit",
        month: "2-digit",
        year: "numeric",

        hour: "2-digit",
        minute: "2-digit",
      }
    )
  }


  /* =========================================
     CONSULTAR
  ========================================= */

  async function consultar() {

    const termoLimpo =
      termo.trim()

    if (!termoLimpo) {
      setErro(
        "Digite um nome ou RG para realizar a consulta."
      )

      return
    }

    try {

      setConsultando(true)
      setErro("")

      const response =
        await fetch(
          `${API_URL}/api/consulta?q=${encodeURIComponent(
            termoLimpo
          )}`,
          {
            credentials:
              "include",
          }
        )

      const data =
        await response.json()

      if (!response.ok) {

        setResultado(null)

        setErro(
          data.message ||
            "Não foi possível realizar a consulta."
        )

        return
      }

      setResultado(data)

    } catch (error) {

      console.error(error)

      setResultado(null)

      setErro(
        "Erro ao conectar com o servidor."
      )

    } finally {

      setConsultando(false)

    }
  }


  function pressionarEnter(
    event:
      React.KeyboardEvent<HTMLInputElement>
  ) {

    if (
      event.key ===
      "Enter"
    ) {
      consultar()
    }
  }


  return (

    <main className="consulta-page">

      <Link
        to="/painel"
        className="consulta-back"
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      <div className="consulta-container">


        {/* =====================================
            HEADER
        ===================================== */}

        <header className="consulta-header">

          <span>
            OPERACIONAL
          </span>

          <h1>
            Central de Consulta
          </h1>

          <p>
            Consulte registros operacionais
            por nome ou RG / ID do indivíduo.
          </p>

        </header>


        {/* =====================================
            BUSCA PRINCIPAL
        ===================================== */}

        <section className="consulta-search-panel">

          <div className="consulta-search-icon">

            <UserSearch
              size={25}
            />

          </div>


          <div className="consulta-search-content">

            <label>
              CONSULTA OPERACIONAL
            </label>

            <div className="consulta-search-input">

              <Search
                size={20}
              />

              <input
                type="text"
                value={termo}
                onChange={(
                  event
                ) =>
                  setTermo(
                    event.target.value
                  )
                }
                onKeyDown={
                  pressionarEnter
                }
                placeholder="Digite nome, RG ou ID..."
                autoFocus
              />

              <button
                type="button"
                onClick={
                  consultar
                }
                disabled={
                  consultando
                }
              >

                {
                  consultando
                    ? "Consultando..."
                    : "Consultar"
                }

              </button>

            </div>


            {
              erro && (

                <p className="consulta-error">

                  {
                    erro
                  }

                </p>

              )
            }

          </div>

        </section>


        {/* =====================================
            SEM CONSULTA
        ===================================== */}

        {
          !resultado &&
          !consultando && (

            <section className="consulta-start">

              <Search
                size={34}
              />

              <strong>
                Realize uma consulta
              </strong>

              <p>
                Pesquise um indivíduo utilizando
                o nome ou RG / ID.
              </p>

            </section>

          )
        }


        {/* =====================================
            RESULTADO
        ===================================== */}

        {
          resultado && (

            <>

              {/* =================================
                  NÃO ENCONTRADO
              ================================= */}

              {
                !resultado.encontrado ? (

                  <section className="consulta-not-found">

                    <UserSearch
                      size={34}
                    />

                    <strong>
                      Nenhum registro encontrado
                    </strong>

                    <p>
                      Não encontramos registros
                      relacionados a{" "}
                      <b>
                        {
                          resultado.termo
                        }
                      </b>.
                    </p>

                  </section>

                ) : (

                  <>

                    {/* =================================
                        RESUMO
                    ================================= */}

                    <section className="consulta-summary">

                      <article>

                        <div>
                          <ShieldAlert
                            size={21}
                          />
                        </div>

                        <strong>
                          {
                            resultado
                              .resumo
                              .procuradosAtivos
                          }
                        </strong>

                        <span>
                          Procurado ativo
                        </span>

                      </article>


                      <article>

                        <div>
                          <ClipboardList
                            size={21}
                          />
                        </div>

                        <strong>
                          {
                            resultado
                              .resumo
                              .totalApreensoes
                          }
                        </strong>

                        <span>
                          Apreensões encontradas
                        </span>

                      </article>


                      <article>

                        <div>
                          <UserSearch
                            size={21}
                          />
                        </div>

                        <strong>
                          {
                            resultado
                              .resumo
                              .totalProcurados
                          }
                        </strong>

                        <span>
                          Registros de procura
                        </span>

                      </article>

                    </section>


                    {/* =================================
                        ALERTA PROCURADO
                    ================================= */}

                    {
                      resultado.procurado && (

                        <section className="consulta-wanted-alert">

                          <div className="consulta-wanted-icon">

                            <AlertTriangle
                              size={24}
                            />

                          </div>


                          <div>

                            <span>
                              ALERTA OPERACIONAL
                            </span>

                            <h2>
                              Indivíduo procurado
                            </h2>

                            <p>
                              {
                                resultado
                                  .procurado
                                  .nome
                              }{" "}

                              possui um registro
                              ativo na lista de
                              procurados.
                            </p>

                          </div>


                          <span className="consulta-wanted-priority">

                            {
                              resultado
                                .procurado
                                .prioridade
                            }

                          </span>

                        </section>

                      )
                    }


                    {/* =================================
                        FICHA DO PROCURADO
                    ================================= */}

                    {
                      resultado
                        .procurados
                        .length > 0 && (

                        <section className="consulta-section">

                          <div className="consulta-section-header">

                            <div>

                              <h2>
                                Registros de procurado
                              </h2>

                              <p>
                                Histórico relacionado
                                ao indivíduo consultado.
                              </p>

                            </div>

                          </div>


                          <div className="consulta-wanted-list">

                            {
                              resultado
                                .procurados
                                .map(
                                  (
                                    item
                                  ) => (

                                    <article
                                      className="consulta-wanted-card"
                                      key={
                                        item.id
                                      }
                                    >

                                      <div className="consulta-wanted-photo">

                                        {
                                          item.foto ? (

                                            <img
                                              src={
                                                `${API_URL}${item.foto}`
                                              }
                                              alt={
                                                item.nome
                                              }
                                            />

                                          ) : (

                                            <div>

                                              <Camera
                                                size={29}
                                              />

                                            </div>

                                          )
                                        }

                                      </div>


                                      <div className="consulta-wanted-info">

                                        <div className="consulta-record-top">

                                          <span>
                                            {
                                              item.protocolo
                                            }
                                          </span>

                                          <span className={`consulta-status consulta-status-${item.status.toLowerCase()}`}>

                                            {
                                              item.status
                                            }

                                          </span>

                                        </div>


                                        <h3>
                                          {
                                            item.nome
                                          }
                                        </h3>


                                        <p className="consulta-rg">

                                          RG / ID:{" "}

                                          {
                                            item.rg ||
                                            "Não informado"
                                          }

                                        </p>


                                        <div className="consulta-info-row">

                                          <div>

                                            <span>
                                              Prioridade
                                            </span>

                                            <strong>
                                              {
                                                item.prioridade
                                              }
                                            </strong>

                                          </div>


                                          <div>

                                            <span>
                                              Registrado
                                            </span>

                                            <strong>
                                              {
                                                formatarData(
                                                  item.criado_em
                                                )
                                              }
                                            </strong>

                                          </div>

                                        </div>


                                        <div className="consulta-record-description">

                                          <span>
                                            Motivo
                                          </span>

                                          <p>
                                            {
                                              item.motivo
                                            }
                                          </p>

                                        </div>


                                        {
                                          item.observacoes && (

                                            <div className="consulta-record-description">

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

                        </section>

                      )
                    }


                    {/* =================================
                        APREENSÕES
                    ================================= */}

                    {
                      resultado
                        .apreensoes
                        .length > 0 && (

                        <section className="consulta-section">

                          <div className="consulta-section-header">

                            <div>

                              <h2>
                                Histórico de apreensões
                              </h2>

                              <p>
                                Registros operacionais
                                associados à consulta.
                              </p>

                            </div>

                          </div>


                          <div className="consulta-seizure-list">

                            {
                              resultado
                                .apreensoes
                                .map(
                                  (
                                    item
                                  ) => (

                                    <article
                                      className="consulta-seizure-card"
                                      key={
                                        item.id
                                      }
                                    >

                                      <div className="consulta-record-top">

                                        <span>
                                          {
                                            item.protocolo
                                          }
                                        </span>

                                        <span className="consulta-seizure-type">

                                          {
                                            item.tipo
                                          }

                                        </span>

                                      </div>


                                      <div className="consulta-seizure-grid">

                                        <div>

                                          <span>
                                            Indivíduo
                                          </span>

                                          <strong>

                                            {
                                              item.suspeito_nome ||
                                              "Não informado"
                                            }

                                          </strong>

                                        </div>


                                        <div>

                                          <span>
                                            RG / ID
                                          </span>

                                          <strong>

                                            {
                                              item.suspeito_rg ||
                                              "Não informado"
                                            }

                                          </strong>

                                        </div>


                                        <div>

                                          <span>
                                            Local
                                          </span>

                                          <strong>

                                            {
                                              item.local
                                            }

                                          </strong>

                                        </div>


                                        <div>

                                          <span>
                                            Responsável
                                          </span>

                                          <strong>

                                            {
                                              item.responsavel_nome
                                            }

                                          </strong>

                                        </div>


                                        <div>

                                          <span>
                                            Data
                                          </span>

                                          <strong>

                                            {
                                              formatarData(
                                                item.criado_em
                                              )
                                            }

                                          </strong>

                                        </div>

                                      </div>


                                      <div className="consulta-record-description">

                                        <span>
                                          Itens apreendidos
                                        </span>

                                        <p>
                                          {
                                            item.itens
                                          }
                                        </p>

                                      </div>


                                      {
                                        (
                                          item.foto_individuo ||
                                          item.foto_inventario
                                        ) && (

                                          <div className="consulta-images">

                                            {
                                              item.foto_individuo && (

                                                <div>

                                                  <span>
                                                    Foto do indivíduo
                                                  </span>

                                                  <img
                                                    src={
                                                      `${API_URL}${item.foto_individuo}`
                                                    }
                                                    alt="Indivíduo"
                                                  />

                                                </div>

                                              )
                                            }


                                            {
                                              item.foto_inventario && (

                                                <div>

                                                  <span>
                                                    Inventário
                                                  </span>

                                                  <img
                                                    src={
                                                      `${API_URL}${item.foto_inventario}`
                                                    }
                                                    alt="Inventário"
                                                  />

                                                </div>

                                              )
                                            }

                                          </div>

                                        )
                                      }

                                    </article>

                                  )
                                )
                            }

                          </div>

                        </section>

                      )
                    }

                  </>

                )
              }

            </>

          )
        }

      </div>

    </main>
  )
}


export default CentralConsulta