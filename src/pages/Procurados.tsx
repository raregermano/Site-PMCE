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
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  Upload,
  X,
} from "lucide-react"

import "./Procurados.css"

type Procurado = {
  id: number

  protocolo: string

  registrado_por_id: string
  registrado_por_nome: string

  nome: string
  rg: string | null

  motivo: string
  prioridade: string

  observacoes: string | null

  foto: string | null

  status: string

  criado_em: string
  atualizado_em: string
}

function Procurados() {
  const [
    procurados,
    setProcurados,
  ] = useState<Procurado[]>([])

  const [
    carregando,
    setCarregando,
  ] = useState(true)

  const [
    busca,
    setBusca,
  ] = useState("")

  const [
    modalNovo,
    setModalNovo,
  ] = useState(false)

  const [
    detalhes,
    setDetalhes,
  ] = useState<Procurado | null>(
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

  const [
    nome,
    setNome,
  ] = useState("")

  const [
    rg,
    setRg,
  ] = useState("")

  const [
    motivo,
    setMotivo,
  ] = useState("")

  const [
    prioridade,
    setPrioridade,
  ] = useState("Normal")

  const [
    observacoes,
    setObservacoes,
  ] = useState("")

  const [
    foto,
    setFoto,
  ] = useState<File | null>(
    null
  )

  const [
    previewFoto,
    setPreviewFoto,
  ] = useState<string | null>(
    null
  )

  /* =========================================
     CARREGAR
  ========================================= */

  async function carregarProcurados() {
    try {
      const response =
        await fetch(
          `${API_URL}/api/procurados`,
          {
            credentials:
              "include",
          }
        )

      if (!response.ok) {
        console.error(
          "Erro ao carregar procurados."
        )

        return
      }

      const data =
        await response.json()

      setProcurados(data)

    } catch (error) {
      console.error(
        "Erro ao carregar procurados:",
        error
      )

    } finally {
      setCarregando(false)
    }
  }

  useEffect(
    () => {
      carregarProcurados()
    },
    []
  )

  /* =========================================
     BUSCA
  ========================================= */

  const filtrados =
    useMemo(
      () => {
        const texto =
          busca
            .trim()
            .toLowerCase()

        if (!texto) {
          return procurados
        }

        return procurados.filter(
          (item) =>
            item.protocolo
              .toLowerCase()
              .includes(texto) ||

            item.nome
              .toLowerCase()
              .includes(texto) ||

            item.rg
              ?.toLowerCase()
              .includes(texto) ||

            item.motivo
              .toLowerCase()
              .includes(texto) ||

            item.prioridade
              .toLowerCase()
              .includes(texto) ||

            item.status
              .toLowerCase()
              .includes(texto)
        )
      },
      [
        busca,
        procurados,
      ]
    )

  /* =========================================
     FORMATAR DATA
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
     FOTO
  ========================================= */

  function selecionarFoto(
    arquivo:
      File | undefined
  ) {
    if (!arquivo) {
      return
    }

    if (
      arquivo.size >
      5 *
        1024 *
        1024
    ) {
      alert(
        "A imagem deve ter no máximo 5 MB."
      )

      return
    }

    setFoto(arquivo)

    setPreviewFoto(
      URL.createObjectURL(
        arquivo
      )
    )
  }

  /* =========================================
     LIMPAR
  ========================================= */

  function limparFormulario() {
    setNome("")
    setRg("")
    setMotivo("")
    setPrioridade("Normal")
    setObservacoes("")

    setFoto(null)
    setPreviewFoto(null)
  }

  function fecharNovo() {
    if (salvando) {
      return
    }

    setModalNovo(false)

    limparFormulario()
  }

  /* =========================================
     CADASTRAR
  ========================================= */

  async function cadastrarProcurado() {
    if (!nome.trim()) {
      alert(
        "Informe o nome do indivíduo."
      )

      return
    }

    if (!motivo.trim()) {
      alert(
        "Informe o motivo da procura."
      )

      return
    }

    try {
      setSalvando(true)

      const formData =
        new FormData()

      formData.append(
        "nome",
        nome.trim()
      )

      formData.append(
        "rg",
        rg.trim()
      )

      formData.append(
        "motivo",
        motivo.trim()
      )

      formData.append(
        "prioridade",
        prioridade
      )

      formData.append(
        "observacoes",
        observacoes.trim()
      )

      if (foto) {
        formData.append(
          "foto",
          foto
        )
      }

      const response =
        await fetch(
          `${API_URL}/api/procurados`,
          {
            method:
              "POST",

            credentials:
              "include",

            body:
              formData,
          }
        )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível cadastrar o procurado."
        )

        return
      }

      await carregarProcurados()

      setModalNovo(false)

      limparFormulario()

    } catch (error) {
      console.error(
        error
      )

      alert(
        "Erro ao conectar com o servidor."
      )

    } finally {
      setSalvando(false)
    }
  }

  /* =========================================
     STATUS
  ========================================= */

  async function alterarStatus(
    status: string
  ) {
    if (!detalhes) {
      return
    }

    try {
      setAtualizandoStatus(
        true
      )

      const response =
        await fetch(
          `${API_URL}/api/procurados/${detalhes.id}/status`,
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
            "Não foi possível atualizar o status."
        )

        return
      }

      setDetalhes(data)

      setProcurados(
        (anteriores) =>
          anteriores.map(
            (item) =>
              item.id === data.id
                ? data
                : item
          )
      )

    } catch (error) {
      console.error(error)

      alert(
        "Erro ao atualizar o status."
      )

    } finally {
      setAtualizandoStatus(
        false
      )
    }
  }

  /* =========================================
     CLASSES
  ========================================= */

  function classePrioridade(
    valor: string
  ) {
    return `procurados-priority procurados-priority-${valor
      .toLowerCase()
      .replace("í", "i")}`
  }

  function classeStatus(
    valor: string
  ) {
    return `procurados-status procurados-status-${valor
      .toLowerCase()}`
  }

  return (
    <main className="procurados-page">

      <Link
        to="/painel"
        className="procurados-back"
      >
        <ArrowLeft
          size={17}
        />

        Voltar ao painel
      </Link>

      <div className="procurados-container">

        {/* HEADER */}

        <header className="procurados-header">

          <div>
            <span>
              OPERACIONAL
            </span>

            <h1>
              Procurados
            </h1>

            <p>
              Consulte e registre indivíduos
              procurados pela corporação.
            </p>
          </div>

          <button
            type="button"
            className="procurados-new"
            onClick={() =>
              setModalNovo(true)
            }
          >
            <Plus size={18} />

            Novo procurado
          </button>

        </header>

        {/* RESUMO */}

        <section className="procurados-summary">

          <article className="procurados-summary-card">

            <div className="procurados-summary-icon">
              <ShieldAlert
                size={24}
              />
            </div>

            <div>
              <strong>
                {
                  procurados.filter(
                    (item) =>
                      item.status ===
                      "Procurado"
                  ).length
                }
              </strong>

              <span>
                Procurados ativos
              </span>
            </div>

          </article>

          <article className="procurados-summary-card">

            <div className="procurados-summary-icon">
              <AlertTriangle
                size={24}
              />
            </div>

            <div>
              <strong>
                {
                  procurados.filter(
                    (item) =>
                      item.prioridade ===
                        "Alta" ||
                      item.prioridade ===
                        "Crítica"
                  ).length
                }
              </strong>

              <span>
                Alta prioridade
              </span>
            </div>

          </article>

          <article className="procurados-summary-card">

            <div className="procurados-summary-icon">
              <CheckCircle2
                size={24}
              />
            </div>

            <div>
              <strong>
                {
                  procurados.filter(
                    (item) =>
                      item.status ===
                      "Capturado"
                  ).length
                }
              </strong>

              <span>
                Capturados
              </span>
            </div>

          </article>

        </section>

        {/* HISTÓRICO */}

        <section className="procurados-panel">

          <div className="procurados-panel-header">

            <div>
              <h2>
                Lista de procurados
              </h2>

              <p>
                {
                  filtrados.length
                }{" "}
                registro(s) encontrado(s)
              </p>
            </div>

            <div className="procurados-search">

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
                placeholder="Buscar nome, RG, protocolo, motivo..."
              />

            </div>

          </div>

          {carregando ? (

            <div className="procurados-empty">
              Carregando procurados...
            </div>

          ) : filtrados.length === 0 ? (

            <div className="procurados-empty">

              <ShieldAlert
                size={32}
              />

              <strong>
                Nenhum procurado encontrado
              </strong>

              <p>
                Os registros de indivíduos
                procurados aparecerão aqui.
              </p>

            </div>

          ) : (

            <div className="procurados-grid">

              {
                filtrados.map(
                  (item) => (

                    <article
                      className="procurados-card"
                      key={item.id}
                    >

                      <div className="procurados-card-image">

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

                            <div className="procurados-card-no-image">

                              <Camera
                                size={30}
                              />

                            </div>

                          )
                        }

                        <span
                          className={
                            classePrioridade(
                              item.prioridade
                            )
                          }
                        >
                          {
                            item.prioridade
                          }
                        </span>

                      </div>

                      <div className="procurados-card-content">

                        <div className="procurados-card-top">

                          <span>
                            {
                              item.protocolo
                            }
                          </span>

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

                        </div>

                        <h3>
                          {
                            item.nome
                          }
                        </h3>

                        <p className="procurados-rg">
                          RG / ID:{" "}
                          {
                            item.rg ||
                            "Não informado"
                          }
                        </p>

                        <p className="procurados-reason">
                          {
                            item.motivo
                          }
                        </p>

                        <div className="procurados-card-footer">

                          <span>
                            {
                              formatarData(
                                item.criado_em
                              )
                            }
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setDetalhes(
                                item
                              )
                            }
                          >
                            <Eye
                              size={15}
                            />

                            Detalhes
                          </button>

                        </div>

                      </div>

                    </article>

                  )
                )
              }

            </div>

          )}

        </section>

      </div>

      {/* MODAL NOVO */}

      {
        modalNovo && (

          <div
            className="procurados-modal-overlay"
            onClick={
              fecharNovo
            }
          >

            <div
              className="procurados-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="procurados-modal-close"
                onClick={
                  fecharNovo
                }
              >
                <X
                  size={19}
                />
              </button>

              <span className="procurados-modal-label">
                REGISTRO OPERACIONAL
              </span>

              <h2>
                Novo procurado
              </h2>

              <p className="procurados-modal-description">
                Informe os dados do indivíduo
                e o motivo da procura.
              </p>

              {/* FOTO */}

              <div className="procurados-upload-card">

                <div className="procurados-upload-title">

                  <Camera
                    size={19}
                  />

                  <div>
                    <strong>
                      Foto do indivíduo
                    </strong>

                    <span>
                      JPG, PNG ou WEBP · Máx. 5 MB
                    </span>
                  </div>

                </div>

                {
                  previewFoto ? (

                    <div className="procurados-preview">

                      <img
                        src={
                          previewFoto
                        }
                        alt="Prévia"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setFoto(null)
                          setPreviewFoto(null)
                        }}
                      >
                        <X
                          size={15}
                        />
                      </button>

                    </div>

                  ) : (

                    <label className="procurados-upload-area">

                      <Upload
                        size={25}
                      />

                      <strong>
                        Selecionar imagem
                      </strong>

                      <span>
                        Clique para escolher
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        onChange={(
                          event
                        ) =>
                          selecionarFoto(
                            event.target.files?.[0]
                          )
                        }
                      />

                    </label>

                  )
                }

              </div>

              {/* NOME / RG */}

              <div className="procurados-form-grid">

                <label className="procurados-field">

                  <span>
                    Nome do indivíduo *
                  </span>

                  <input
                    type="text"
                    value={nome}
                    onChange={(
                      event
                    ) =>
                      setNome(
                        event.target.value
                      )
                    }
                    placeholder="Ex: João Silva"
                  />

                </label>

                <label className="procurados-field">

                  <span>
                    RG / ID
                  </span>

                  <input
                    type="text"
                    value={rg}
                    onChange={(
                      event
                    ) =>
                      setRg(
                        event.target.value
                      )
                    }
                    placeholder="Ex: 2534"
                  />

                </label>

              </div>

              {/* PRIORIDADE */}

              <label className="procurados-field">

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

                  <option value="Normal">
                    Normal
                  </option>

                  <option value="Alta">
                    Alta
                  </option>

                  <option value="Crítica">
                    Crítica
                  </option>
                </select>

              </label>

              {/* MOTIVO */}

              <label className="procurados-field">

                <span>
                  Motivo da procura *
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
                  placeholder="Descreva o motivo pelo qual o indivíduo está sendo procurado..."
                />

              </label>

              {/* OBSERVAÇÕES */}

              <label className="procurados-field">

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

              <div className="procurados-modal-actions">

                <button
                  type="button"
                  className="procurados-cancel"
                  onClick={
                    fecharNovo
                  }
                  disabled={
                    salvando
                  }
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  className="procurados-submit"
                  onClick={
                    cadastrarProcurado
                  }
                  disabled={
                    salvando
                  }
                >
                  {
                    salvando
                      ? "Registrando..."
                      : "Registrar procurado"
                  }
                </button>

              </div>

            </div>

          </div>

        )
      }

      {/* MODAL DETALHES */}

      {
        detalhes && (

          <div
            className="procurados-modal-overlay"
            onClick={() =>
              setDetalhes(null)
            }
          >

            <div
              className="procurados-modal procurados-details-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="procurados-modal-close"
                onClick={() =>
                  setDetalhes(null)
                }
              >
                <X
                  size={19}
                />
              </button>

              <span className="procurados-modal-label">
                FICHA OPERACIONAL
              </span>

              <h2>
                {
                  detalhes.protocolo
                }
              </h2>

              <div className="procurados-details-layout">

                <div className="procurados-details-photo">

                  {
                    detalhes.foto ? (

                      <img
                        src={
                          `${API_URL}${detalhes.foto}`
                        }
                        alt={
                          detalhes.nome
                        }
                      />

                    ) : (

                      <div className="procurados-details-no-photo">

                        <Camera
                          size={34}
                        />

                        <span>
                          Sem fotografia
                        </span>

                      </div>

                    )
                  }

                </div>

                <div className="procurados-details-info">

                  <div className="procurados-details-item">

                    <span>
                      Nome
                    </span>

                    <strong>
                      {
                        detalhes.nome
                      }
                    </strong>

                  </div>

                  <div className="procurados-details-item">

                    <span>
                      RG / ID
                    </span>

                    <strong>
                      {
                        detalhes.rg ||
                        "Não informado"
                      }
                    </strong>

                  </div>

                  <div className="procurados-details-item">

                    <span>
                      Prioridade
                    </span>

                    <strong
                      className={
                        classePrioridade(
                          detalhes.prioridade
                        )
                      }
                    >
                      {
                        detalhes.prioridade
                      }
                    </strong>

                  </div>

                  <div className="procurados-details-item">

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

                  <div className="procurados-details-item">

                    <span>
                      Registrado por
                    </span>

                    <strong>
                      {
                        detalhes.registrado_por_nome
                      }
                    </strong>

                  </div>

                  <div className="procurados-details-item">

                    <span>
                      Data
                    </span>

                    <strong>
                      {
                        formatarData(
                          detalhes.criado_em
                        )
                      }
                    </strong>

                  </div>

                </div>

              </div>

              <div className="procurados-details-block">

                <span>
                  Motivo da procura
                </span>

                <p>
                  {
                    detalhes.motivo
                  }
                </p>

              </div>

              <div className="procurados-details-block">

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

              <div className="procurados-status-actions">

                {
                  detalhes.status !==
                    "Procurado" && (

                    <button
                      type="button"
                      className="procurados-status-button secondary"
                      onClick={() =>
                        alterarStatus(
                          "Procurado"
                        )
                      }
                      disabled={
                        atualizandoStatus
                      }
                    >
                      Marcar como Procurado
                    </button>

                  )
                }

                {
                  detalhes.status !==
                    "Capturado" && (

                    <button
                      type="button"
                      className="procurados-status-button captured"
                      onClick={() =>
                        alterarStatus(
                          "Capturado"
                        )
                      }
                      disabled={
                        atualizandoStatus
                      }
                    >
                      <CheckCircle2
                        size={16}
                      />

                      Marcar como Capturado
                    </button>

                  )
                }

                {
                  detalhes.status !==
                    "Encerrado" && (

                    <button
                      type="button"
                      className="procurados-status-button closed"
                      onClick={() =>
                        alterarStatus(
                          "Encerrado"
                        )
                      }
                      disabled={
                        atualizandoStatus
                      }
                    >
                      Encerrar registro
                    </button>

                  )
                }

              </div>

            </div>

          </div>

        )
      }

    </main>
  )
}

export default Procurados