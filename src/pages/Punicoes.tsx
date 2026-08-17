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
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  X,
} from "lucide-react"

import "./Punicoes.css"


type DiscordUser = {
  id: string
  username: string
  globalName: string | null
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

  usuario?: {
    discordId: string
    nome: string
    username: string
    avatar: string | null
  }
}


type Punicao = {
  id: number

  protocolo: string

  policial_id: string
  policial_qra: string
  policial_rg: string | null

  tipo: string
  motivo: string

  inicio: string | null
  fim: string | null

  observacoes: string | null

  aplicado_por_id: string
  aplicado_por_nome: string

  status: string

  criado_em: string
  atualizado_em: string
}


function Punicoes() {
  const navigate =
    useNavigate()

  const [
    user,
    setUser,
  ] = useState<DiscordUser | null>(
    null
  )

  const [
    podeGerenciar,
    setPodeGerenciar,
  ] = useState(false)

  const [
    punicoes,
    setPunicoes,
  ] = useState<Punicao[]>([])

  const [
    efetivo,
    setEfetivo,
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
    filtroStatus,
    setFiltroStatus,
  ] = useState("Todos")

  const [
    modalNova,
    setModalNova,
  ] = useState(false)

  const [
    detalhes,
    setDetalhes,
  ] = useState<Punicao | null>(
    null
  )

  const [
    salvando,
    setSalvando,
  ] = useState(false)

  const [
    atualizandoStatus,
    setAtualizandoStatus,
  ] = useState(false)


  /* =========================================
     FORMULÁRIO
  ========================================= */

  const [
    policialId,
    setPolicialId,
  ] = useState("")

  const [
    tipo,
    setTipo,
  ] = useState("")

  const [
    motivo,
    setMotivo,
  ] = useState("")

  const [
    inicio,
    setInicio,
  ] = useState("")

  const [
    fim,
    setFim,
  ] = useState("")

  const [
    observacoes,
    setObservacoes,
  ] = useState("")


  /* =========================================
     CARREGAR AUTENTICAÇÃO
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

      setUser(
        data.user
      )

      setPodeGerenciar(
        data.permissions
          ?.gerenciarEfetivo === true
      )

      if (
        data.permissions
          ?.gerenciarEfetivo === true
      ) {
        carregarEfetivo()
      }

    } catch (error) {
      console.error(
        "Erro ao carregar autenticação:",
        error
      )
    }
  }


  /* =========================================
     CARREGAR PUNIÇÕES
  ========================================= */

  async function carregarPunicoes() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/punicoes`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        console.error(
          "Erro ao carregar punições."
        )

        return
      }

      const data =
        await response.json()

      setPunicoes(
        data
      )

    } catch (error) {
      console.error(
        "Erro ao carregar punições:",
        error
      )
    }
  }


  /* =========================================
     CARREGAR EFETIVO ADMIN
  ========================================= */

  async function carregarEfetivo() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/admin/efetivo`,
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


  useEffect(
    () => {
      async function iniciar() {
        await Promise.all([
          carregarAuth(),
          carregarPunicoes(),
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
     RESUMO
  ========================================= */

  const ativas =
    punicoes.filter(
      (item) =>
        item.status ===
        "Ativa"
    ).length

  const cumpridas =
    punicoes.filter(
      (item) =>
        item.status ===
        "Cumprida"
    ).length

  const canceladas =
    punicoes.filter(
      (item) =>
        item.status ===
        "Cancelada"
    ).length


  /* =========================================
     FILTRO
  ========================================= */

  const filtradas =
    useMemo(
      () => {
        const texto =
          busca
            .trim()
            .toLowerCase()

        return punicoes.filter(
          (item) => {
            const combinaBusca =
              !texto ||

              item.protocolo
                .toLowerCase()
                .includes(texto) ||

              item.policial_qra
                .toLowerCase()
                .includes(texto) ||

              item.policial_rg
                ?.toLowerCase()
                .includes(texto) ||

              item.tipo
                .toLowerCase()
                .includes(texto) ||

              item.motivo
                .toLowerCase()
                .includes(texto)

            const combinaStatus =
              filtroStatus ===
                "Todos" ||

              item.status ===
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
        punicoes,
      ]
    )


  /* =========================================
     DATA
  ========================================= */

  function formatarData(
    data:
      string | null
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


  function formatarDataSimples(
    data:
      string | null
  ) {
    if (!data) {
      return "-"
    }

    const date =
      new Date(
        `${data}T12:00:00`
      )

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return data
    }

    return date.toLocaleDateString(
      "pt-BR"
    )
  }


  /* =========================================
     CLASSES
  ========================================= */

  function classeStatus(
    status: string
  ) {
    return `punicoes-status punicoes-status-${status
      .toLowerCase()}`
  }


  function classeTipo(
    tipoPunicao: string
  ) {
    const normalizado =
      tipoPunicao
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

    return `punicoes-type punicoes-type-${normalizado}`
  }


  /* =========================================
     LIMPAR FORMULÁRIO
  ========================================= */

  function limparFormulario() {
    setPolicialId("")
    setTipo("")
    setMotivo("")
    setInicio("")
    setFim("")
    setObservacoes("")
  }


  function fecharNova() {
    if (salvando) {
      return
    }

    setModalNova(
      false
    )

    limparFormulario()
  }


  /* =========================================
     NOVA PUNIÇÃO
  ========================================= */

  async function registrarPunicao() {
    if (!policialId) {
      alert(
        "Selecione o policial."
      )

      return
    }

    if (!tipo) {
      alert(
        "Selecione o tipo da punição."
      )

      return
    }

    if (!motivo.trim()) {
      alert(
        "Informe o motivo da punição."
      )

      return
    }

    if (
      inicio &&
      fim &&
      fim < inicio
    ) {
      alert(
        "A data final não pode ser anterior à data inicial."
      )

      return
    }

    try {
      setSalvando(
        true
      )

      const response =
        await fetch(
          `${API_URL}/api/admin/punicoes`,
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

                tipo,

                motivo:
                  motivo.trim(),

                inicio:
                  inicio || null,

                fim:
                  fim || null,

                observacoes:
                  observacoes.trim(),
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível registrar a punição."
        )

        return
      }

      await carregarPunicoes()

      setModalNova(
        false
      )

      limparFormulario()

    } catch (error) {
      console.error(
        error
      )

      alert(
        "Erro ao conectar ao servidor."
      )

    } finally {
      setSalvando(
        false
      )
    }
  }


  /* =========================================
     ALTERAR STATUS
  ========================================= */

  async function alterarStatus(
    status: string
  ) {
    if (
      !detalhes ||
      !podeGerenciar
    ) {
      return
    }

    try {
      setAtualizandoStatus(
        true
      )

      const response =
        await fetch(
          `${API_URL}/api/admin/punicoes/${detalhes.id}/status`,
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
                status,
              }),
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível atualizar a punição."
        )

        return
      }

      setDetalhes(
        data
      )

      setPunicoes(
        (anteriores) =>
          anteriores.map(
            (item) =>
              item.id === data.id
                ? data
                : item
          )
      )

    } catch (error) {
      console.error(
        error
      )

      alert(
        "Erro ao atualizar a punição."
      )

    } finally {
      setAtualizandoStatus(
        false
      )
    }
  }


  if (
    carregando
  ) {
    return (
      <main className="punicoes-loading">
        Carregando punições...
      </main>
    )
  }


  if (!user) {
    return null
  }


  return (
    <main className="punicoes-page">

      {/* =====================================
          VOLTAR
      ===================================== */}

      <Link
        to="/painel"
        className="punicoes-back"
      >
        <ArrowLeft
          size={17}
        />

        Voltar ao painel
      </Link>


      <div className="punicoes-container">

        {/* =====================================
            HEADER
        ===================================== */}

        <header className="punicoes-header">

          <div>
            <span>
              CORPORAÇÃO
            </span>

            <h1>
              Punições
            </h1>

            <p>
              Consulte registros disciplinares
              vinculados ao efetivo da corporação.
            </p>
          </div>


          {
            podeGerenciar && (

              <button
                type="button"
                className="punicoes-new"
                onClick={() =>
                  setModalNova(
                    true
                  )
                }
              >
                <Plus
                  size={18}
                />

                Nova punição
              </button>

            )
          }

        </header>


        {/* =====================================
            RESUMO
        ===================================== */}

        <section className="punicoes-summary">

          <article className="punicoes-summary-card">

            <div className="punicoes-summary-icon">
              <ShieldAlert
                size={23}
              />
            </div>

            <div>
              <strong>
                {
                  punicoes.length
                }
              </strong>

              <span>
                Registros totais
              </span>
            </div>

          </article>


          <article className="punicoes-summary-card">

            <div className="punicoes-summary-icon">
              <AlertTriangle
                size={23}
              />
            </div>

            <div>
              <strong>
                {ativas}
              </strong>

              <span>
                Punições ativas
              </span>
            </div>

          </article>


          <article className="punicoes-summary-card">

            <div className="punicoes-summary-icon">
              <CheckCircle2
                size={23}
              />
            </div>

            <div>
              <strong>
                {cumpridas}
              </strong>

              <span>
                Cumpridas
              </span>
            </div>

          </article>


          <article className="punicoes-summary-card">

            <div className="punicoes-summary-icon">
              <X
                size={23}
              />
            </div>

            <div>
              <strong>
                {canceladas}
              </strong>

              <span>
                Canceladas
              </span>
            </div>

          </article>

        </section>


        {/* =====================================
            LISTAGEM
        ===================================== */}

        <section className="punicoes-panel">

          <div className="punicoes-panel-header">

            <div>
              <h2>
                Histórico disciplinar
              </h2>

              <p>
                {
                  filtradas.length
                }{" "}
                registro(s) encontrado(s)
              </p>
            </div>


            <div className="punicoes-filters">

              <div className="punicoes-search">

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
                  placeholder="Buscar QRA, RG, protocolo, motivo..."
                />

              </div>


              <select
                className="punicoes-select"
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

                <option value="Ativa">
                  Ativas
                </option>

                <option value="Cumprida">
                  Cumpridas
                </option>

                <option value="Cancelada">
                  Canceladas
                </option>
              </select>

            </div>

          </div>


          {
            filtradas.length === 0 ? (

              <div className="punicoes-empty">

                <ShieldAlert
                  size={31}
                />

                <strong>
                  Nenhuma punição encontrada
                </strong>

                <p>
                  Os registros disciplinares
                  aparecerão aqui.
                </p>

              </div>

            ) : (

              <div className="punicoes-table-wrapper">

                <table className="punicoes-table">

                  <thead>
                    <tr>
                      <th>
                        Protocolo
                      </th>

                      <th>
                        Policial
                      </th>

                      <th>
                        Tipo
                      </th>

                      <th>
                        Responsável
                      </th>

                      <th>
                        Status
                      </th>

                      <th>
                        Data
                      </th>

                      <th>
                        Ações
                      </th>
                    </tr>
                  </thead>


                  <tbody>

                    {
                      filtradas.map(
                        (
                          item
                        ) => (

                          <tr
                            key={
                              item.id
                            }
                          >

                            <td>
                              <strong className="punicoes-protocolo">
                                {
                                  item.protocolo
                                }
                              </strong>
                            </td>


                            <td>
                              <strong>
                                {
                                  item.policial_qra
                                }
                              </strong>

                              <span className="punicoes-table-sub">
                                RG{" "}
                                {
                                  item.policial_rg ||
                                  "não informado"
                                }
                              </span>
                            </td>


                            <td>
                              <span
                                className={
                                  classeTipo(
                                    item.tipo
                                  )
                                }
                              >
                                {
                                  item.tipo
                                }
                              </span>
                            </td>


                            <td>
                              {
                                item.aplicado_por_nome
                              }
                            </td>


                            <td>
                              <span
                                className={
                                  classeStatus(
                                    item.status
                                  )
                                }
                              >
                                {
                                  item.status
                                }
                              </span>
                            </td>


                            <td>
                              {
                                formatarData(
                                  item.criado_em
                                )
                              }
                            </td>


                            <td>
                              <button
                                type="button"
                                className="punicoes-view"
                                onClick={() =>
                                  setDetalhes(
                                    item
                                  )
                                }
                              >
                                <Eye
                                  size={16}
                                />

                                Detalhes
                              </button>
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
          NOVA PUNIÇÃO
      ===================================== */}

      {
        modalNova &&
        podeGerenciar && (

          <div
            className="punicoes-modal-overlay"
            onClick={
              fecharNova
            }
          >

            <div
              className="punicoes-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="punicoes-modal-close"
                onClick={
                  fecharNova
                }
              >
                <X
                  size={19}
                />
              </button>


              <span className="punicoes-modal-label">
                GESTÃO DISCIPLINAR
              </span>

              <h2>
                Nova punição
              </h2>

              <p className="punicoes-modal-description">
                Registre uma medida disciplinar
                para um membro do efetivo.
              </p>


              {/* POLICIAL */}

              <label className="punicoes-field">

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
                    Selecione um policial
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


              {/* TIPO */}

              <label className="punicoes-field">

                <span>
                  Tipo da punição *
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
                  <option value="">
                    Selecione
                  </option>

                  <option value="Advertência">
                    Advertência
                  </option>

                  <option value="Advertência Escrita">
                    Advertência Escrita
                  </option>

                  <option value="Suspensão">
                    Suspensão
                  </option>

                  <option value="Rebaixamento Administrativo">
                    Rebaixamento Administrativo
                  </option>

                  <option value="Exoneração">
                    Exoneração
                  </option>
                </select>

              </label>


              {/* PERÍODO */}

              <div className="punicoes-form-grid">

                <label className="punicoes-field">

                  <span>
                    Início
                  </span>

                  <input
                    type="date"
                    value={
                      inicio
                    }
                    onChange={(
                      event
                    ) =>
                      setInicio(
                        event.target.value
                      )
                    }
                  />

                </label>


                <label className="punicoes-field">

                  <span>
                    Fim
                  </span>

                  <input
                    type="date"
                    value={
                      fim
                    }
                    onChange={(
                      event
                    ) =>
                      setFim(
                        event.target.value
                      )
                    }
                  />

                </label>

              </div>


              {/* MOTIVO */}

              <label className="punicoes-field">

                <span>
                  Motivo *
                </span>

                <textarea
                  value={
                    motivo
                  }
                  onChange={(
                    event
                  ) =>
                    setMotivo(
                      event.target.value
                    )
                  }
                  rows={5}
                  placeholder="Descreva o motivo da punição..."
                />

              </label>


              {/* OBSERVAÇÕES */}

              <label className="punicoes-field">

                <span>
                  Observações
                </span>

                <textarea
                  value={
                    observacoes
                  }
                  onChange={(
                    event
                  ) =>
                    setObservacoes(
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Informações adicionais..."
                />

              </label>


              <div className="punicoes-modal-actions">

                <button
                  type="button"
                  className="punicoes-cancel"
                  onClick={
                    fecharNova
                  }
                  disabled={
                    salvando
                  }
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  className="punicoes-submit"
                  onClick={
                    registrarPunicao
                  }
                  disabled={
                    salvando
                  }
                >
                  {
                    salvando
                      ? "Registrando..."
                      : "Registrar punição"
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
            className="punicoes-modal-overlay"
            onClick={() =>
              setDetalhes(
                null
              )
            }
          >

            <div
              className="punicoes-modal punicoes-details-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="punicoes-modal-close"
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


              <span className="punicoes-modal-label">
                REGISTRO DISCIPLINAR
              </span>

              <h2>
                {
                  detalhes.protocolo
                }
              </h2>


              <div className="punicoes-details-grid">

                <div>
                  <span>
                    Policial
                  </span>

                  <strong>
                    {
                      detalhes.policial_qra
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    RG / ID
                  </span>

                  <strong>
                    {
                      detalhes.policial_rg ||
                      "Não informado"
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Tipo
                  </span>

                  <strong>
                    {
                      detalhes.tipo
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
                    Aplicado por
                  </span>

                  <strong>
                    {
                      detalhes.aplicado_por_nome
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Registrado em
                  </span>

                  <strong>
                    {
                      formatarData(
                        detalhes.criado_em
                      )
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Início
                  </span>

                  <strong>
                    {
                      formatarDataSimples(
                        detalhes.inicio
                      )
                    }
                  </strong>
                </div>


                <div>
                  <span>
                    Fim
                  </span>

                  <strong>
                    {
                      formatarDataSimples(
                        detalhes.fim
                      )
                    }
                  </strong>
                </div>

              </div>


              <div className="punicoes-details-block">

                <span>
                  Motivo
                </span>

                <p>
                  {
                    detalhes.motivo
                  }
                </p>

              </div>


              <div className="punicoes-details-block">

                <span>
                  Observações
                </span>

                <p>
                  {
                    detalhes.observacoes ||
                    "Nenhuma observação registrada."
                  }
                </p>

              </div>


              {
                podeGerenciar && (

                  <div className="punicoes-status-actions">

                    {
                      detalhes.status !==
                        "Ativa" && (

                        <button
                          type="button"
                          className="punicoes-status-button active"
                          onClick={() =>
                            alterarStatus(
                              "Ativa"
                            )
                          }
                          disabled={
                            atualizandoStatus
                          }
                        >
                          Marcar como ativa
                        </button>

                      )
                    }


                    {
                      detalhes.status !==
                        "Cumprida" && (

                        <button
                          type="button"
                          className="punicoes-status-button completed"
                          onClick={() =>
                            alterarStatus(
                              "Cumprida"
                            )
                          }
                          disabled={
                            atualizandoStatus
                          }
                        >
                          <CheckCircle2
                            size={16}
                          />

                          Marcar como cumprida
                        </button>

                      )
                    }


                    {
                      detalhes.status !==
                        "Cancelada" && (

                        <button
                          type="button"
                          className="punicoes-status-button cancelled"
                          onClick={() =>
                            alterarStatus(
                              "Cancelada"
                            )
                          }
                          disabled={
                            atualizandoStatus
                          }
                        >
                          <X
                            size={16}
                          />

                          Cancelar punição
                        </button>

                      )
                    }

                  </div>

                )
              }

            </div>

          </div>

        )
      }

    </main>
  )
}


export default Punicoes