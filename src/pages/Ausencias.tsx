import API_URL from "../config/api"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Plus,
  X,
  XCircle,
} from "lucide-react"

type Solicitacao = {
  id: number
  discord_id: string
  inicio: string
  fim: string
  motivo: string
  observacoes: string
  status: "Pendente" | "Aprovada" | "Recusada"
  criado_em: string
  analisado_por_id?: string | null
  analisado_por_nome?: string | null
  analisado_em?: string | null
  observacao_analise?: string | null
  solicitacao_origem_id?: number | null
}

function Ausencias() {
  const [modalAberto, setModalAberto] = useState(false)
  const [modalDetalhes, setModalDetalhes] =
    useState<Solicitacao | null>(null)

  const [inicio, setInicio] = useState("")
  const [fim, setFim] = useState("")
  const [motivo, setMotivo] = useState("")
  const [observacoes, setObservacoes] = useState("")
  const [
    solicitacaoOrigemId,
    setSolicitacaoOrigemId,
  ] = useState<number | null>(null)

  const [solicitacoes, setSolicitacoes] =
    useState<Solicitacao[]>([])

  const [carregando, setCarregando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  /* =========================
     CARREGAR AUSÊNCIAS
  ========================= */

  useEffect(() => {
    async function carregarAusencias() {
      try {
        const response = await fetch(
          `${API_URL}/api/ausencias`,
          {
            credentials: "include",
          }
        )

        if (!response.ok) {
          console.error(
            "Erro ao carregar solicitações."
          )
          return
        }

        const data = await response.json()

        setSolicitacoes(data)
      } catch (error) {
        console.error(
          "Erro ao carregar ausências:",
          error
        )
      } finally {
        setCarregando(false)
      }
    }

    carregarAusencias()
  }, [])

  /* =========================
     ENVIAR SOLICITAÇÃO
  ========================= */

  async function enviarSolicitacao() {
    if (!inicio || !fim || !motivo) {
      alert(
        "Preencha a data de início, data de retorno e motivo."
      )
      return
    }

    if (fim < inicio) {
      alert(
        "A data de retorno não pode ser anterior à data de início."
      )
      return
    }

    try {
      setEnviando(true)

      const response = await fetch(
        `${API_URL}/api/ausencias`,
        {
          method: "POST",

          credentials: "include",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            inicio,
            fim,
            motivo,
            observacoes,
            solicitacao_origem_id:
              solicitacaoOrigemId,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível enviar a solicitação."
        )
        return
      }

      setSolicitacoes((anteriores) => [
        data,
        ...anteriores,
      ])

      setInicio("")
      setFim("")
      setMotivo("")
      setObservacoes("")
      setSolicitacaoOrigemId(
        null
      )

      setModalAberto(false)
    } catch (error) {
      console.error(error)

      alert(
        "Não foi possível conectar ao servidor."
      )
    } finally {
      setEnviando(false)
    }
  }

  /* =========================
     FUNÇÕES
  ========================= */

  function formatarData(data: string) {
    if (!data) {
      return "-"
    }

    const parteData = data.split("T")[0]

    const [ano, mes, dia] =
      parteData.split("-")

    if (!ano || !mes || !dia) {
      return data
    }

    return `${dia}/${mes}/${ano}`
  }

  function formatarDataHora(data: string) {
    if (!data) {
      return "-"
    }

    try {
      const normalizada =
        data.includes("T")
          ? data
          : data.replace(" ", "T") + "Z"

      const date = new Date(normalizada)

      if (Number.isNaN(date.getTime())) {
        return data
      }

      return date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return data
    }
  }

  function protocolo(id: number) {
    return `AUS-${String(id).padStart(4, "0")}`
  }

  function limparFormulario() {
    setInicio("")
    setFim("")
    setMotivo("")
    setObservacoes("")
    setSolicitacaoOrigemId(
      null
    )
  }

  function abrirNovaSolicitacao() {
    limparFormulario()
    setModalDetalhes(null)
    setModalAberto(true)
  }

  function retificarSolicitacao(
    solicitacao: Solicitacao
  ) {
    setInicio(
      solicitacao.inicio
    )
    setFim(
      solicitacao.fim
    )
    setMotivo(
      solicitacao.motivo
    )
    setObservacoes(
      solicitacao.observacoes ||
        ""
    )
    setSolicitacaoOrigemId(
      solicitacao.id
    )
    setModalDetalhes(null)
    setModalAberto(true)
  }

  function fecharModal() {
    if (enviando) {
      return
    }

    setModalAberto(false)
    limparFormulario()
  }

  /* =========================
     CONTADORES
  ========================= */

  const pendentes = solicitacoes.filter(
    (solicitacao) =>
      solicitacao.status === "Pendente"
  ).length

  const aprovadas = solicitacoes.filter(
    (solicitacao) =>
      solicitacao.status === "Aprovada"
  ).length

  const recusadas = solicitacoes.filter(
    (solicitacao) =>
      solicitacao.status === "Recusada"
  ).length

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "32px 40px 60px",
        background: "#f5f7fb",
      }}
    >
      {/* =========================
          VOLTAR
      ========================= */}

      <Link
        to="/painel"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          color: "#0866f5",
          fontSize: "13px",
          fontWeight: 700,
          textDecoration: "none",
        }}
      >
        <ArrowLeft size={17} />

        Voltar ao painel
      </Link>

      {/* =========================
          CONTAINER
      ========================= */}

      <div
        style={{
          width: "100%",
          maxWidth: "1450px",
          margin: "45px auto 0",
        }}
      >
        {/* =========================
            CABEÇALHO
        ========================= */}

        <header
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "25px",
          }}
        >
          <div>
            <span
              style={{
                color: "#0866f5",
                fontSize: "10px",
                fontWeight: 800,
                letterSpacing: "1.6px",
              }}
            >
              MEU SERVIÇO
            </span>

            <h1
              style={{
                margin: "7px 0 0",
                fontSize: "46px",
                letterSpacing: "-1px",
                color: "#101828",
              }}
            >
              Ausências
            </h1>

            <p
              style={{
                maxWidth: "650px",
                margin: "9px 0 0",
                fontSize: "16px",
                lineHeight: 1.6,
                color: "#667085",
              }}
            >
              Gerencie suas solicitações de
              afastamento e acompanhe o andamento
              de cada pedido.
            </p>
          </div>

          <button
            type="button"
            onClick={
              abrirNovaSolicitacao
            }
            style={{
              height: "52px",
              padding: "0 23px",
              display: "flex",
              alignItems: "center",
              gap: "9px",
              border: 0,
              borderRadius: "10px",
              background: "#0866f5",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow:
                "0 8px 20px rgba(8, 102, 245, 0.18)",
            }}
          >
            <Plus size={18} />

            Nova Solicitação
          </button>
        </header>

        {/* =========================
            RESUMO
        ========================= */}

        <section
          style={{
            marginTop: "34px",
            display: "grid",
            gridTemplateColumns:
              "repeat(4, minmax(0, 1fr))",
            gap: "18px",
          }}
        >
          {/* TOTAL */}

          <article className="absence-summary">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div className="absence-card-icon">
                <FileText size={21} />
              </div>

              <span className="absence-card-tag">
                TOTAL
              </span>
            </div>

            <div>
              <strong>
                {solicitacoes.length}
              </strong>

              <span>
                Solicitações registradas
              </span>
            </div>
          </article>

          {/* PENDENTES */}

          <article className="absence-summary">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div className="absence-card-icon pending">
                <Clock size={21} />
              </div>

              <span className="absence-card-tag">
                ANÁLISE
              </span>
            </div>

            <div>
              <strong>{pendentes}</strong>

              <span>
                Aguardando análise
              </span>
            </div>
          </article>

          {/* APROVADAS */}

          <article className="absence-summary">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div className="absence-card-icon approved">
                <CheckCircle2 size={21} />
              </div>

              <span className="absence-card-tag">
                APROVADAS
              </span>
            </div>

            <div>
              <strong>{aprovadas}</strong>

              <span>
                Solicitações aprovadas
              </span>
            </div>
          </article>

          {/* RECUSADAS */}

          <article className="absence-summary">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div className="absence-card-icon rejected">
                <XCircle size={21} />
              </div>

              <span className="absence-card-tag">
                RECUSADAS
              </span>
            </div>

            <div>
              <strong>{recusadas}</strong>

              <span>
                Solicitações recusadas
              </span>
            </div>
          </article>
        </section>

        {/* =========================
            HISTÓRICO
        ========================= */}

        <section
          style={{
            marginTop: "24px",
            overflow: "hidden",
            border:
              "1px solid #e3e8ef",
            borderRadius: "16px",
            background: "#ffffff",
            boxShadow:
              "0 8px 30px rgba(15, 23, 42, 0.035)",
          }}
        >
          {/* HEADER HISTÓRICO */}

          <div
            style={{
              padding: "25px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "20px",
              borderBottom:
                "1px solid #edf0f4",
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "18px",
                  color: "#101828",
                }}
              >
                Histórico de solicitações
              </h2>

              <p
                style={{
                  margin: "6px 0 0",
                  fontSize: "11px",
                  color: "#98a2b3",
                }}
              >
                Consulte seus pedidos e acompanhe
                o status de cada solicitação.
              </p>
            </div>

            <div
              style={{
                padding: "8px 12px",
                border:
                  "1px solid #e5eaf1",
                borderRadius: "8px",
                background: "#f9fafb",
                fontSize: "9px",
                fontWeight: 800,
                color: "#667085",
              }}
            >
              {solicitacoes.length} REGISTRO(S)
            </div>
          </div>

          {/* CARREGANDO */}

          {carregando && (
            <div
              style={{
                minHeight: "250px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#98a2b3",
              }}
            >
              Carregando solicitações...
            </div>
          )}

          {/* VAZIO */}

          {!carregando &&
            solicitacoes.length === 0 && (
              <div
                style={{
                  minHeight: "300px",
                  padding: "40px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: "62px",
                    height: "62px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "16px",
                    background: "#eef5ff",
                    color: "#0866f5",
                  }}
                >
                  <CalendarDays
                    size={27}
                  />
                </div>

                <h3
                  style={{
                    margin:
                      "17px 0 0",
                    fontSize: "15px",
                    color: "#344054",
                  }}
                >
                  Nenhuma solicitação
                </h3>

                <p
                  style={{
                    maxWidth: "380px",
                    margin:
                      "7px 0 0",
                    fontSize: "11px",
                    lineHeight: 1.6,
                    color: "#98a2b3",
                  }}
                >
                  Quando você solicitar uma
                  ausência, ela aparecerá aqui
                  para acompanhamento.
                </p>
              </div>
            )}

          {/* TABELA */}

          {!carregando &&
            solicitacoes.length > 0 && (
              <div
                style={{
                  overflowX: "auto",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    minWidth: "1050px",
                    borderCollapse:
                      "collapse",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background:
                          "#f8fafc",
                      }}
                    >
                      <th className="absence-th">
                        Protocolo
                      </th>

                      <th className="absence-th">
                        Período
                      </th>

                      <th className="absence-th">
                        Motivo
                      </th>

                      <th className="absence-th">
                        Solicitação
                      </th>

                      <th className="absence-th">
                        Status
                      </th>

                      <th
                        className="absence-th"
                        style={{
                          textAlign:
                            "right",
                        }}
                      >
                        Ações
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {solicitacoes.map(
                      (solicitacao) => {
                        const statusClass =
                          solicitacao.status ===
                          "Aprovada"
                            ? "approved"
                            : solicitacao.status ===
                              "Recusada"
                            ? "rejected"
                            : "pending"

                        return (
                          <tr
                            key={
                              solicitacao.id
                            }
                            className="absence-table-row"
                          >
                            {/* PROTOCOLO */}

                            <td className="absence-td">
                              <strong
                                style={{
                                  color:
                                    "#101828",
                                }}
                              >
                                {protocolo(
                                  solicitacao.id
                                )}
                              </strong>

                              <span className="absence-table-sub">
                                Solicitação de
                                ausência
                              </span>
                            </td>

                            {/* PERÍODO */}

                            <td className="absence-td">
                              <strong>
                                {formatarData(
                                  solicitacao.inicio
                                )}
                              </strong>

                              <span className="absence-table-sub">
                                até{" "}
                                {formatarData(
                                  solicitacao.fim
                                )}
                              </span>
                            </td>

                            {/* MOTIVO */}

                            <td className="absence-td">
                              <strong>
                                {
                                  solicitacao.motivo
                                }
                              </strong>

                              <span className="absence-table-sub">
                                {solicitacao
                                  .observacoes
                                  ? solicitacao
                                      .observacoes
                                      .length >
                                    35
                                    ? `${solicitacao.observacoes.slice(
                                        0,
                                        35
                                      )}...`
                                    : solicitacao.observacoes
                                  : "Sem observações"}
                              </span>
                            </td>

                            {/* DATA */}

                            <td className="absence-td">
                              <span>
                                {formatarDataHora(
                                  solicitacao.criado_em
                                )}
                              </span>
                            </td>

                            {/* STATUS */}

                            <td className="absence-td">
                              <span
                                className={`absence-status ${statusClass}`}
                              >
                                {
                                  solicitacao.status
                                }
                              </span>
                            </td>

                            {/* AÇÕES */}

                            <td
                              className="absence-td"
                              style={{
                                textAlign:
                                  "right",
                              }}
                            >
                              <button
                                type="button"
                                className="absence-view-button"
                                onClick={() =>
                                  setModalDetalhes(
                                    solicitacao
                                  )
                                }
                              >
                                <Eye
                                  size={
                                    16
                                  }
                                />

                                Detalhes
                              </button>
                            </td>
                          </tr>
                        )
                      }
                    )}
                  </tbody>
                </table>
              </div>
            )}
        </section>
      </div>

      {/* =========================
          MODAL NOVA SOLICITAÇÃO
      ========================= */}

      {modalAberto && (
        <div
          onClick={fecharModal}
          className="absence-modal-overlay"
        >
          <div
            onClick={(event) =>
              event.stopPropagation()
            }
            className="absence-modal"
          >
            {/* FECHAR */}

            <button
              type="button"
              onClick={fecharModal}
              className="absence-modal-close"
            >
              <X size={19} />
            </button>

            {/* CABEÇALHO */}

            <div
              style={{
                paddingRight: "50px",
              }}
            >
              <span className="absence-modal-label">
                {solicitacaoOrigemId
                  ? "RETIFICAR SOLICITAÇÃO"
                  : "NOVA SOLICITAÇÃO"}
              </span>

              <h2
                style={{
                  margin: "8px 0 0",
                  fontSize: "32px",
                  letterSpacing:
                    "-0.7px",
                  color: "#101828",
                }}
              >
                {solicitacaoOrigemId
                  ? "Retificar ausência"
                  : "Solicitar ausência"}
              </h2>

              <p
                style={{
                  maxWidth: "620px",
                  margin: "9px 0 0",
                  fontSize: "13px",
                  lineHeight: 1.65,
                  color: "#667085",
                }}
              >
                {solicitacaoOrigemId
                  ? `Revise os dados da ${protocolo(
                      solicitacaoOrigemId
                    )} e envie a correção para uma nova análise.`
                  : "Informe o período e o motivo do afastamento. Após o envio, sua solicitação ficará aguardando análise."}
              </p>
            </div>

            {/* AVISO */}

            <div className="absence-modal-notice">
              <Clock size={19} />

              <div>
                <strong>
                  Análise necessária
                </strong>

                <p>
                  O envio da solicitação
                  não significa aprovação
                  automática.
                </p>
              </div>
            </div>

            {/* DATAS */}

            <div
              style={{
                marginTop: "26px",
                display: "grid",
                gridTemplateColumns:
                  "1fr 1fr",
                gap: "16px",
              }}
            >
              <label className="absence-field">
                <span>
                  Data de início *
                </span>

                <input
                  type="date"
                  value={inicio}
                  onChange={(event) =>
                    setInicio(
                      event.target.value
                    )
                  }
                />
              </label>

              <label className="absence-field">
                <span>
                  Data de retorno *
                </span>

                <input
                  type="date"
                  value={fim}
                  onChange={(event) =>
                    setFim(
                      event.target.value
                    )
                  }
                />
              </label>
            </div>

            {/* MOTIVO */}

            <label className="absence-field">
              <span>Motivo *</span>

              <select
                value={motivo}
                onChange={(event) =>
                  setMotivo(
                    event.target.value
                  )
                }
              >
                <option value="">
                  Selecione um motivo
                </option>

                <option value="Motivos pessoais">
                  Motivos pessoais
                </option>

                <option value="Viagem">
                  Viagem
                </option>

                <option value="Compromissos externos">
                  Compromissos externos
                </option>

                <option value="Estudos">
                  Estudos
                </option>

                <option value="Outros">
                  Outros
                </option>
              </select>
            </label>

            {/* OBSERVAÇÃO */}

            <label className="absence-field">
              <span>Observações</span>

              <textarea
                value={observacoes}
                onChange={(event) =>
                  setObservacoes(
                    event.target.value
                  )
                }
                placeholder="Explique brevemente o motivo da sua ausência..."
                rows={6}
              />
            </label>

            {/* BOTÕES */}

            <div className="absence-modal-actions">
              <button
                type="button"
                onClick={fecharModal}
                disabled={enviando}
                className="absence-cancel-button"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={
                  enviarSolicitacao
                }
                disabled={enviando}
                className="absence-submit-button"
              >
                {enviando
                  ? "Enviando..."
                  : solicitacaoOrigemId
                    ? "Enviar retificação"
                    : "Enviar solicitação"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================
          MODAL DETALHES
      ========================= */}

      {modalDetalhes && (
        <div
          className="absence-modal-overlay"
          onClick={() =>
            setModalDetalhes(null)
          }
        >
          <div
            className="absence-details-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="absence-modal-close"
              onClick={() =>
                setModalDetalhes(null)
              }
            >
              <X size={19} />
            </button>

            <span className="absence-modal-label">
              DETALHES DA SOLICITAÇÃO
            </span>

            <h2
              style={{
                margin: "8px 0 0",
                fontSize: "28px",
                color: "#101828",
              }}
            >
              {protocolo(
                modalDetalhes.id
              )}
            </h2>

            {modalDetalhes
              .solicitacao_origem_id && (
              <div className="absence-origin-box">
                Esta solicitação é uma
                retificação de{" "}
                <strong>
                  {protocolo(
                    modalDetalhes
                      .solicitacao_origem_id
                  )}
                </strong>
                .
              </div>
            )}

            <div className="absence-details-grid">
              <div>
                <span>
                  Data de início
                </span>

                <strong>
                  {formatarData(
                    modalDetalhes.inicio
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Data de retorno
                </span>

                <strong>
                  {formatarData(
                    modalDetalhes.fim
                  )}
                </strong>
              </div>

              <div>
                <span>Motivo</span>

                <strong>
                  {
                    modalDetalhes.motivo
                  }
                </strong>
              </div>

              <div>
                <span>Status</span>

                <strong>
                  {
                    modalDetalhes.status
                  }
                </strong>
              </div>
            </div>

            <div className="absence-details-observation">
              <span>Observações</span>

              <p>
                {modalDetalhes.observacoes ||
                  "Nenhuma observação informada."}
              </p>
            </div>

            {modalDetalhes.status ===
              "Recusada" && (
              <div className="absence-rejection-box">
                <div>
                  <span>
                    MOTIVO DA RECUSA
                  </span>

                  <p>
                    {modalDetalhes
                      .observacao_analise ||
                      "Nenhum motivo foi informado pelo gestor."}
                  </p>
                </div>

                <div className="absence-rejection-meta">
                  {modalDetalhes
                    .analisado_por_nome && (
                    <small>
                      Analisado por{" "}
                      <strong>
                        {
                          modalDetalhes
                            .analisado_por_nome
                        }
                      </strong>
                    </small>
                  )}

                  {modalDetalhes
                    .analisado_em && (
                    <small>
                      {formatarDataHora(
                        modalDetalhes
                          .analisado_em
                      )}
                    </small>
                  )}
                </div>

                <button
                  type="button"
                  className="absence-retify-button"
                  onClick={() =>
                    retificarSolicitacao(
                      modalDetalhes
                    )
                  }
                >
                  Retificar solicitação
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  )
}

export default Ausencias