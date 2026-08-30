import API_URL from "../config/api"
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"

import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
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

  status:
    | "Pendente"
    | "Aprovada"
    | "Recusada"

  criado_em: string

  analisado_por_id: string | null
  analisado_por_nome: string | null
  analisado_em: string | null
  observacao_analise: string | null
  solicitacao_origem_id?: number | null

  usuario?: {
    discordId: string
    nome: string
    username?: string
    avatar: string | null
  }
}


function AnaliseAusencias() {

  /* =========================================
     ESTADOS
  ========================================= */

  const [solicitacoes, setSolicitacoes] =
    useState<Solicitacao[]>([])

  const [carregando, setCarregando] =
    useState(true)

  const [processandoId, setProcessandoId] =
    useState<number | null>(null)

  const [detalhes, setDetalhes] =
    useState<Solicitacao | null>(null)

  const [
    solicitacaoAnalise,
    setSolicitacaoAnalise,
  ] = useState<Solicitacao | null>(null)

  const [
    decisao,
    setDecisao,
  ] = useState<
    "Aprovada" | "Recusada" | null
  >(null)

  const [
    observacaoAnalise,
    setObservacaoAnalise,
  ] = useState("")


  /* =========================================
     CARREGAR SOLICITAÇÕES
  ========================================= */

  async function carregar() {
    try {

      const response = await fetch(
        `${API_URL}/api/admin/ausencias`,
        {
          credentials: "include",
        }
      )

      if (!response.ok) {

        const data = await response
          .json()
          .catch(() => null)

        console.error(
          data?.message ||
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


  useEffect(() => {

    carregar()

  }, [])


  /* =========================================
     MODAL DE ANÁLISE
  ========================================= */

  function abrirAnalise(
    solicitacao: Solicitacao,
    novaDecisao:
      | "Aprovada"
      | "Recusada"
  ) {

    setSolicitacaoAnalise(
      solicitacao
    )

    setDecisao(
      novaDecisao
    )

    setObservacaoAnalise("")
  }


  function fecharAnalise() {

    if (processandoId !== null) {
      return
    }

    setSolicitacaoAnalise(null)

    setDecisao(null)

    setObservacaoAnalise("")
  }


  /* =========================================
     APROVAR / RECUSAR
  ========================================= */

  async function alterarStatus() {

    if (
      !solicitacaoAnalise ||
      !decisao
    ) {
      return
    }


    if (
      decisao === "Recusada" &&
      !observacaoAnalise.trim()
    ) {

      alert(
        "Informe o motivo da recusa."
      )

      return
    }


    try {

      setProcessandoId(
        solicitacaoAnalise.id
      )


      const response = await fetch(
        `${API_URL}/api/admin/ausencias/${solicitacaoAnalise.id}/status`,
        {
          method: "PATCH",

          credentials: "include",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            status: decisao,

            observacao:
              observacaoAnalise.trim(),
          }),
        }
      )


      const data = await response.json()


      if (!response.ok) {

        alert(
          data.message ||
          "Não foi possível atualizar a solicitação."
        )

        return
      }


      await carregar()


      setDetalhes(null)

      setSolicitacaoAnalise(null)

      setDecisao(null)

      setObservacaoAnalise("")


    } catch (error) {

      console.error(error)

      alert(
        "Erro ao conectar ao servidor."
      )

    } finally {

      setProcessandoId(null)

    }
  }


  /* =========================================
     CONTADORES
  ========================================= */

  const pendentes = useMemo(
    () =>
      solicitacoes.filter(
        (item) =>
          item.status === "Pendente"
      ).length,

    [solicitacoes]
  )


  const aprovadas = useMemo(
    () =>
      solicitacoes.filter(
        (item) =>
          item.status === "Aprovada"
      ).length,

    [solicitacoes]
  )


  const recusadas = useMemo(
    () =>
      solicitacoes.filter(
        (item) =>
          item.status === "Recusada"
      ).length,

    [solicitacoes]
  )


  /* =========================================
     FORMATAÇÃO
  ========================================= */

  function formatarData(
    data: string
  ) {

    if (!data) {
      return "-"
    }

    const parteData =
      data.split("T")[0]

    const [
      ano,
      mes,
      dia,
    ] = parteData.split("-")


    if (
      !ano ||
      !mes ||
      !dia
    ) {
      return data
    }


    return `${dia}/${mes}/${ano}`
  }


  function formatarDataHora(
    data: string | null
  ) {

    if (!data) {
      return "-"
    }


    try {

      let valor = data

      if (
        !valor.includes("T")
      ) {
        valor =
          valor.replace(
            " ",
            "T"
          )
      }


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

    } catch {

      return data

    }
  }


  function protocolo(
    id: number
  ) {

    return `AUS-${String(id).padStart(
      4,
      "0"
    )}`
  }


  /* =========================================
     RETURN
  ========================================= */

  return (

    <main
      style={{
        minHeight: "100vh",

        padding:
          "38px 42px 60px",

        background:
          "#f5f7fb",
      }}
    >

      {/* =====================================
          VOLTAR
      ===================================== */}

      <Link
        to="/painel"
        style={{
          display:
            "inline-flex",

          alignItems:
            "center",

          gap: "8px",

          color:
            "#0866f5",

          fontWeight: 700,

          textDecoration:
            "none",
        }}
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      {/* =====================================
          CONTEÚDO
      ===================================== */}

      <div
        style={{
          maxWidth:
            "1600px",

          margin:
            "40px auto 0",
        }}
      >

        {/* CABEÇALHO */}

        <div>

          <span
            style={{
              color:
                "#0866f5",

              fontSize:
                "10px",

              fontWeight:
                800,

              letterSpacing:
                "1.5px",
            }}
          >
            ADMINISTRAÇÃO
          </span>


          <h1
            style={{
              margin:
                "8px 0 0",

              fontSize:
                "44px",

              color:
                "#101828",
            }}
          >
            Análise de Ausências
          </h1>


          <p
            style={{
              margin:
                "10px 0 0",

              fontSize:
                "15px",

              color:
                "#667085",
            }}
          >
            Analise, aprove ou recuse
            solicitações enviadas pelos membros.
          </p>

        </div>


        {/* ===================================
            CARDS
        =================================== */}

        <div
          style={{
            marginTop:
              "32px",

            display:
              "grid",

            gridTemplateColumns:
              "repeat(3, 1fr)",

            gap:
              "18px",
          }}
        >

          {/* PENDENTES */}

          <div
            className="absence-summary"
          >

            <div
              className="
                absence-card-icon
                pending
              "
            >
              <Clock
                size={26}
              />
            </div>


            <div>

              <strong>
                {pendentes}
              </strong>

              <span>
                Pendentes
              </span>

            </div>

          </div>


          {/* APROVADAS */}

          <div
            className="absence-summary"
          >

            <div
              className="
                absence-card-icon
                approved
              "
            >

              <CheckCircle2
                size={26}
              />

            </div>


            <div>

              <strong>
                {aprovadas}
              </strong>

              <span>
                Aprovadas
              </span>

            </div>

          </div>


          {/* RECUSADAS */}

          <div
            className="absence-summary"
          >

            <div
              className="
                absence-card-icon
                rejected
              "
            >

              <XCircle
                size={26}
              />

            </div>


            <div>

              <strong>
                {recusadas}
              </strong>

              <span>
                Recusadas
              </span>

            </div>

          </div>

        </div>


        {/* ===================================
            SOLICITAÇÕES
        =================================== */}

        <section
          style={{
            marginTop:
              "24px",

            overflow:
              "hidden",

            border:
              "1px solid #e3e8ef",

            borderRadius:
              "16px",

            background:
              "#ffffff",
          }}
        >

          {/* HEADER */}

          <div
            style={{
              padding:
                "26px 30px",

              borderBottom:
                "1px solid #edf0f4",
            }}
          >

            <h2
              style={{
                margin: 0,

                fontSize:
                  "20px",

                color:
                  "#101828",
              }}
            >
              Solicitações
            </h2>

          </div>


          {/* CARREGANDO */}

          {carregando ? (

            <div
              style={{
                padding:
                  "60px",

                textAlign:
                  "center",

                color:
                  "#98a2b3",
              }}
            >
              Carregando...
            </div>

          ) : solicitacoes.length === 0 ? (

            <div
              style={{
                padding:
                  "70px 30px",

                textAlign:
                  "center",

                color:
                  "#98a2b3",
              }}
            >

              Nenhuma solicitação encontrada.

            </div>

          ) : (

            /* =================================
               TABELA
            ================================= */

            <div
              style={{
                overflowX:
                  "auto",
              }}
            >

              <table
                style={{
                  width:
                    "100%",

                  minWidth:
                    "1150px",

                  borderCollapse:
                    "collapse",
                }}
              >

                {/* CABEÇALHO */}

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
                      Membro
                    </th>

                    <th className="absence-th">
                      Período
                    </th>

                    <th className="absence-th">
                      Motivo
                    </th>

                    <th className="absence-th">
                      Status
                    </th>

                    <th className="absence-th">
                      Ações
                    </th>

                  </tr>

                </thead>


                {/* CORPO */}

                <tbody>

                  {solicitacoes.map(
                    (solicitacao) => (

                      <tr
                        key={
                          solicitacao.id
                        }
                        className="
                          absence-table-row
                        "
                      >

                        {/* =====================
                            PROTOCOLO
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <strong>
                            {protocolo(
                              solicitacao.id
                            )}
                          </strong>

                        </td>


                        {/* =====================
                            MEMBRO
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <div
                            style={{
                              display:
                                "flex",

                              alignItems:
                                "center",

                              gap:
                                "12px",
                            }}
                          >

                            {/* AVATAR */}

                            {solicitacao
                              .usuario
                              ?.avatar ? (

                              <img
                                src={
                                  solicitacao
                                    .usuario
                                    .avatar
                                }
                                alt={
                                  solicitacao
                                    .usuario
                                    .nome
                                }
                                style={{
                                  width:
                                    "42px",

                                  height:
                                    "42px",

                                  borderRadius:
                                    "50%",

                                  objectFit:
                                    "cover",
                                }}
                              />

                            ) : (

                              <div
                                style={{
                                  width:
                                    "42px",

                                  height:
                                    "42px",

                                  borderRadius:
                                    "50%",

                                  display:
                                    "flex",

                                  alignItems:
                                    "center",

                                  justifyContent:
                                    "center",

                                  background:
                                    "#edf4ff",

                                  color:
                                    "#0866f5",

                                  fontWeight:
                                    800,
                                }}
                              >

                                {solicitacao
                                  .usuario
                                  ?.nome
                                  ?.charAt(0)
                                  .toUpperCase() ||
                                  "?"}

                              </div>

                            )}


                            {/* NOME */}

                            <div>

                              <strong>

                                {solicitacao
                                  .usuario
                                  ?.nome ||
                                  "Usuário"}

                              </strong>


                              <span
                                className="
                                  absence-table-sub
                                "
                              >

                                {solicitacao
                                  .usuario
                                  ?.username

                                  ? `@${solicitacao.usuario.username}`

                                  : solicitacao.discord_id}

                              </span>

                            </div>

                          </div>

                        </td>


                        {/* =====================
                            PERÍODO
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <strong>

                            {formatarData(
                              solicitacao.inicio
                            )}

                          </strong>


                          <span
                            className="
                              absence-table-sub
                            "
                          >

                            até{" "}

                            {formatarData(
                              solicitacao.fim
                            )}

                          </span>

                        </td>


                        {/* =====================
                            MOTIVO
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <strong>

                            {
                              solicitacao.motivo
                            }

                          </strong>

                        </td>


                        {/* =====================
                            STATUS
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <span
                            className={
                              `absence-status ${
                                solicitacao.status ===
                                "Aprovada"

                                  ? "approved"

                                  : solicitacao.status ===
                                    "Recusada"

                                  ? "rejected"

                                  : "pending"
                              }`
                            }
                          >

                            {
                              solicitacao.status
                            }

                          </span>

                        </td>


                        {/* =====================
                            AÇÕES
                        ===================== */}

                        <td
                          className="
                            absence-td
                          "
                        >

                          <div
                            style={{
                              display:
                                "flex",

                              alignItems:
                                "center",

                              gap:
                                "8px",

                              flexWrap:
                                "wrap",
                            }}
                          >

                            {/* DETALHES */}

                            <button
                              type="button"
                              className="
                                absence-view-button
                              "
                              onClick={() =>
                                setDetalhes(
                                  solicitacao
                                )
                              }
                            >

                              <Eye
                                size={16}
                              />

                              Detalhes

                            </button>


                            {/* APROVAR / RECUSAR */}

                            {solicitacao.status ===
                              "Pendente" && (

                              <>

                                {/* APROVAR */}

                                <button
                                  type="button"

                                  onClick={() =>
                                    abrirAnalise(
                                      solicitacao,
                                      "Aprovada"
                                    )
                                  }

                                  disabled={
                                    processandoId ===
                                    solicitacao.id
                                  }

                                  style={{
                                    height:
                                      "42px",

                                    padding:
                                      "0 14px",

                                    border:
                                      0,

                                    borderRadius:
                                      "8px",

                                    background:
                                      "#16a34a",

                                    color:
                                      "#ffffff",

                                    fontWeight:
                                      700,

                                    cursor:
                                      "pointer",
                                  }}
                                >

                                  Aprovar

                                </button>


                                {/* RECUSAR */}

                                <button
                                  type="button"

                                  onClick={() =>
                                    abrirAnalise(
                                      solicitacao,
                                      "Recusada"
                                    )
                                  }

                                  disabled={
                                    processandoId ===
                                    solicitacao.id
                                  }

                                  style={{
                                    height:
                                      "42px",

                                    padding:
                                      "0 14px",

                                    border:
                                      0,

                                    borderRadius:
                                      "8px",

                                    background:
                                      "#dc2626",

                                    color:
                                      "#ffffff",

                                    fontWeight:
                                      700,

                                    cursor:
                                      "pointer",
                                  }}
                                >

                                  Recusar

                                </button>

                              </>

                            )}

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>


      {/* =====================================
          MODAL DETALHES
      ===================================== */}

      {detalhes && (

        <div
          className="
            absence-modal-overlay
          "

          onClick={() =>
            setDetalhes(null)
          }
        >

          <div
            className="
              absence-details-modal
            "

            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* FECHAR */}

            <button
              type="button"

              className="
                absence-modal-close
              "

              onClick={() =>
                setDetalhes(null)
              }
            >

              <X
                size={19}
              />

            </button>


            {/* TÍTULO */}

            <span
              className="
                absence-modal-label
              "
            >
              SOLICITAÇÃO DE AUSÊNCIA
            </span>


            <h2
              style={{
                margin:
                  "8px 0 0",

                color:
                  "#101828",
              }}
            >

              {protocolo(
                detalhes.id
              )}

            </h2>


            {/* =================================
                DADOS
            ================================= */}

            <div
              className="
                absence-details-grid
              "
            >

              {/* MEMBRO */}

              <div>

                <span>
                  Membro
                </span>


                <strong>

                  {detalhes
                    .usuario
                    ?.nome ||
                    "Usuário"}

                </strong>


                <small
                  style={{
                    display:
                      "block",

                    marginTop:
                      "5px",

                    color:
                      "#98a2b3",
                  }}
                >

                  {detalhes
                    .usuario
                    ?.username

                    ? `@${detalhes.usuario.username}`

                    : detalhes.discord_id}

                </small>

              </div>


              {/* STATUS */}

              <div>

                <span>
                  Status
                </span>

                <strong>
                  {
                    detalhes.status
                  }
                </strong>

              </div>


              {/* INÍCIO */}

              <div>

                <span>
                  Início
                </span>

                <strong>

                  {formatarData(
                    detalhes.inicio
                  )}

                </strong>

              </div>


              {/* RETORNO */}

              <div>

                <span>
                  Retorno
                </span>

                <strong>

                  {formatarData(
                    detalhes.fim
                  )}

                </strong>

              </div>


              {/* MOTIVO */}

              <div>

                <span>
                  Motivo
                </span>

                <strong>
                  {
                    detalhes.motivo
                  }
                </strong>

              </div>

            </div>


            {/* =================================
                OBSERVAÇÕES DO MEMBRO
            ================================= */}

            <div
              className="
                absence-details-observation
              "
            >

              <span>
                Observações do solicitante
              </span>


              <p>

                {detalhes.observacoes ||
                  "Nenhuma observação informada."}

              </p>

            </div>


            {/* =================================
                ANÁLISE JÁ REALIZADA
            ================================= */}

            {detalhes.status !==
              "Pendente" && (

              <div
                style={{
                  marginTop:
                    "18px",

                  padding:
                    "20px",

                  border:
                    "1px solid #e5eaf1",

                  borderRadius:
                    "12px",

                  background:
                    "#f8fafc",
                }}
              >

                <span
                  style={{
                    display:
                      "block",

                    fontSize:
                      "9px",

                    fontWeight:
                      800,

                    letterSpacing:
                      "1px",

                    color:
                      "#0866f5",
                  }}
                >
                  ANÁLISE ADMINISTRATIVA
                </span>


                {/* RESPONSÁVEL */}

                <div
                  style={{
                    marginTop:
                      "16px",

                    display:
                      "grid",

                    gridTemplateColumns:
                      "1fr 1fr",

                    gap:
                      "14px",
                  }}
                >

                  <div>

                    <span
                      style={{
                        display:
                          "block",

                        fontSize:
                          "9px",

                        fontWeight:
                          800,

                        color:
                          "#98a2b3",
                      }}
                    >
                      RESPONSÁVEL
                    </span>


                    <strong
                      style={{
                        display:
                          "block",

                        marginTop:
                          "6px",

                        color:
                          "#344054",
                      }}
                    >

                      {detalhes
                        .analisado_por_nome ||
                        "Não informado"}

                    </strong>

                  </div>


                  {/* DATA */}

                  <div>

                    <span
                      style={{
                        display:
                          "block",

                        fontSize:
                          "9px",

                        fontWeight:
                          800,

                        color:
                          "#98a2b3",
                      }}
                    >
                      ANALISADO EM
                    </span>


                    <strong
                      style={{
                        display:
                          "block",

                        marginTop:
                          "6px",

                        color:
                          "#344054",
                      }}
                    >

                      {formatarDataHora(
                        detalhes.analisado_em
                      )}

                    </strong>

                  </div>

                </div>


                {/* OBSERVAÇÃO */}

                <div
                  style={{
                    marginTop:
                      "18px",
                  }}
                >

                  <span
                    style={{
                      display:
                        "block",

                      fontSize:
                        "9px",

                      fontWeight:
                        800,

                      color:
                        "#98a2b3",
                    }}
                  >
                    OBSERVAÇÃO DA ANÁLISE
                  </span>


                  <p
                    style={{
                      margin:
                        "7px 0 0",

                      lineHeight:
                        1.6,

                      color:
                        "#475467",
                    }}
                  >

                    {detalhes
                      .observacao_analise ||
                      "Nenhuma observação registrada."}

                  </p>

                </div>

              </div>

            )}


            {/* =================================
                BOTÕES SE PENDENTE
            ================================= */}

            {detalhes.status ===
              "Pendente" && (

              <div
                className="
                  absence-modal-actions
                "
              >

                {/* RECUSAR */}

                <button
                  type="button"

                  onClick={() =>
                    abrirAnalise(
                      detalhes,
                      "Recusada"
                    )
                  }

                  style={{
                    height:
                      "48px",

                    padding:
                      "0 20px",

                    border:
                      0,

                    borderRadius:
                      "9px",

                    background:
                      "#dc2626",

                    color:
                      "#ffffff",

                    fontWeight:
                      700,

                    cursor:
                      "pointer",
                  }}
                >

                  Recusar

                </button>


                {/* APROVAR */}

                <button
                  type="button"

                  onClick={() =>
                    abrirAnalise(
                      detalhes,
                      "Aprovada"
                    )
                  }

                  style={{
                    height:
                      "48px",

                    padding:
                      "0 20px",

                    border:
                      0,

                    borderRadius:
                      "9px",

                    background:
                      "#16a34a",

                    color:
                      "#ffffff",

                    fontWeight:
                      700,

                    cursor:
                      "pointer",
                  }}
                >

                  Aprovar

                </button>

              </div>

            )}

          </div>

        </div>

      )}


      {/* =====================================
          MODAL CONFIRMAR ANÁLISE
      ===================================== */}

      {solicitacaoAnalise &&
        decisao && (

        <div
          className="
            absence-modal-overlay
          "

          onClick={
            fecharAnalise
          }
        >

          <div
            className="
              absence-details-modal
            "

            onClick={(event) =>
              event.stopPropagation()
            }

            style={{
              maxWidth:
                "650px",
            }}
          >

            {/* FECHAR */}

            <button
              type="button"

              className="
                absence-modal-close
              "

              onClick={
                fecharAnalise
              }
            >

              <X
                size={19}
              />

            </button>


            {/* LABEL */}

            <span
              className="
                absence-modal-label
              "
            >
              ANÁLISE ADMINISTRATIVA
            </span>


            {/* TÍTULO */}

            <h2
              style={{
                margin:
                  "8px 0 0",

                fontSize:
                  "28px",

                color:
                  "#101828",
              }}
            >

              {decisao ===
                "Aprovada"

                ? "Aprovar solicitação"

                : "Recusar solicitação"}

            </h2>


            {/* TEXTO */}

            <p
              style={{
                marginTop:
                  "10px",

                fontSize:
                  "13px",

                color:
                  "#667085",

                lineHeight:
                  1.6,
              }}
            >

              Você está analisando{" "}

              <strong>

                {protocolo(
                  solicitacaoAnalise.id
                )}

              </strong>

              , enviada por{" "}

              <strong>

                {solicitacaoAnalise
                  .usuario
                  ?.nome ||
                  "Usuário"}

              </strong>

              .

            </p>


            {/* AVISO */}

            <div
              style={{
                marginTop:
                  "20px",

                padding:
                  "15px",

                borderRadius:
                  "10px",

                border:
                  decisao ===
                  "Aprovada"

                    ? "1px solid #bbf7d0"

                    : "1px solid #fecaca",

                background:
                  decisao ===
                  "Aprovada"

                    ? "#f0fdf4"

                    : "#fef2f2",

                color:
                  decisao ===
                  "Aprovada"

                    ? "#15803d"

                    : "#b91c1c",

                fontSize:
                  "11px",

                lineHeight:
                  1.5,
              }}
            >

              {decisao ===
                "Aprovada"

                ? "Ao confirmar, a solicitação será marcada como aprovada."

                : "Ao confirmar, a solicitação será recusada. O motivo da recusa é obrigatório."}

            </div>


            {/* CAMPO */}

            <label
              className="
                absence-field
              "
            >

              <span>

                {decisao ===
                  "Recusada"

                  ? "Motivo da recusa *"

                  : "Observação da análise"}

              </span>


              <textarea
                value={
                  observacaoAnalise
                }

                onChange={(event) =>
                  setObservacaoAnalise(
                    event.target.value
                  )
                }

                placeholder={
                  decisao ===
                  "Recusada"

                    ? "Informe por que esta solicitação está sendo recusada..."

                    : "Adicione uma observação, se necessário..."
                }

                maxLength={
                  1000
                }

                rows={6}
              />


              <small
                style={{
                  color:
                    "#98a2b3",

                  textAlign:
                    "right",
                }}
              >

                {
                  observacaoAnalise
                    .length
                }
                /1000

              </small>

            </label>


            {/* BOTÕES */}

            <div
              className="
                absence-modal-actions
              "
            >

              {/* CANCELAR */}

              <button
                type="button"

                className="
                  absence-cancel-button
                "

                onClick={
                  fecharAnalise
                }

                disabled={
                  processandoId ===
                  solicitacaoAnalise.id
                }
              >

                Cancelar

              </button>


              {/* CONFIRMAR */}

              <button
                type="button"

                onClick={
                  alterarStatus
                }

                disabled={
                  processandoId ===
                    solicitacaoAnalise.id ||

                  (
                    decisao ===
                    "Recusada" &&

                    !observacaoAnalise
                      .trim()
                  )
                }

                style={{
                  height:
                    "52px",

                  padding:
                    "0 24px",

                  border:
                    0,

                  borderRadius:
                    "10px",

                  background:
                    decisao ===
                    "Aprovada"

                      ? "#16a34a"

                      : "#dc2626",

                  color:
                    "#ffffff",

                  fontWeight:
                    700,

                  opacity:
                    (
                      decisao ===
                      "Recusada" &&

                      !observacaoAnalise
                        .trim()
                    )

                      ? 0.55

                      : 1,

                  cursor:
                    processandoId ===
                    solicitacaoAnalise.id

                      ? "wait"

                      : (
                          decisao ===
                          "Recusada" &&

                          !observacaoAnalise
                            .trim()
                        )

                      ? "not-allowed"

                      : "pointer",
                }}
              >

                {processandoId ===
                  solicitacaoAnalise.id

                  ? "Processando..."

                  : decisao ===
                    "Aprovada"

                  ? "Confirmar aprovação"

                  : "Confirmar recusa"}

              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  )
}


export default AnaliseAusencias