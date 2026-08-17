import API_URL from "../config/api"
import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Edit3,
  Hash,
  Plus,
  Search,
  Shield,
  Users,
  X,
  XCircle,
} from "lucide-react"

import "./GestaoEfetivo.css"

type UsuarioDiscord = {
  discordId: string
  nome: string
  username?: string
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
  usuario?: UsuarioDiscord
}

function GestaoEfetivo() {
  const navigate = useNavigate()

  const [policiais, setPoliciais] =
    useState<Policial[]>([])

  const [carregando, setCarregando] =
    useState(true)

  const [modalAberto, setModalAberto] =
    useState(false)

  const [editando, setEditando] =
    useState<Policial | null>(null)

  const [salvando, setSalvando] =
    useState(false)

  const [busca, setBusca] =
    useState("")

  const [filtroSituacao, setFiltroSituacao] =
    useState("Todos")

  const [filtroSubdivisao, setFiltroSubdivisao] =
    useState("Todas")

  const [discordId, setDiscordId] =
    useState("")

  const [qra, setQra] =
    useState("")

  const [rg, setRg] =
    useState("")

  const [patente, setPatente] =
    useState("")

  const [subdivisao, setSubdivisao] =
    useState("")

  const [situacao, setSituacao] =
    useState("Ativo")

  /* =========================================
     CARREGAR EFETIVO
  ========================================= */

  async function carregarEfetivo() {
    try {
      const response = await fetch(
        `${API_URL}/api/admin/efetivo`,
        {
          credentials: "include",
        }
      )

      if (response.status === 401) {
        navigate("/login")
        return
      }

      if (response.status === 403) {
        alert(
          "Você não possui permissão para acessar a Gestão de Efetivo."
        )

        navigate("/painel")
        return
      }

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => null)

        alert(
          data?.message ||
            "Não foi possível carregar o efetivo."
        )

        return
      }

      const data = await response.json()

      setPoliciais(data)
    } catch (error) {
      console.error(
        "Erro ao carregar efetivo:",
        error
      )

      alert(
        "Não foi possível conectar ao servidor."
      )
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarEfetivo()
  }, [])

  /* =========================================
     MODAL
  ========================================= */

  function limparFormulario() {
    setDiscordId("")
    setQra("")
    setRg("")
    setPatente("")
    setSubdivisao("")
    setSituacao("Ativo")
    setEditando(null)
  }

  function abrirCadastro() {
    limparFormulario()
    setModalAberto(true)
  }

  function abrirEdicao(
    policial: Policial
  ) {
    setEditando(policial)

    setDiscordId(
      policial.discord_id
    )

    setQra(
      policial.qra || ""
    )

    setRg(
      policial.rg || ""
    )

    setPatente(
      policial.patente || ""
    )

    setSubdivisao(
      policial.subdivisao || ""
    )

    setSituacao(
      policial.situacao || "Ativo"
    )

    setModalAberto(true)
  }

  function fecharModal() {
    if (salvando) {
      return
    }

    setModalAberto(false)

    limparFormulario()
  }

  /* =========================================
     SALVAR
  ========================================= */

  async function salvarPolicial() {
    if (
      !discordId.trim() ||
      !qra.trim() ||
      !rg.trim() ||
      !patente.trim()
    ) {
      alert(
        "Preencha Discord ID, QRA, RG e patente."
      )

      return
    }

    try {
      setSalvando(true)

      const response = await fetch(
        `${API_URL}/api/admin/efetivo/${discordId.trim()}`,
        {
          method: "PUT",

          credentials: "include",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            qra: qra.trim(),
            rg: rg.trim(),
            patente,
            subdivisao,
            situacao,
          }),
        }
      )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível salvar o policial."
        )

        return
      }

      await carregarEfetivo()

      fecharModal()
    } catch (error) {
      console.error(
        "Erro ao salvar policial:",
        error
      )

      alert(
        "Não foi possível conectar ao servidor."
      )
    } finally {
      setSalvando(false)
    }
  }

  /* =========================================
     REMOVER
  ========================================= */

  async function removerPolicial(
    policial: Policial
  ) {
    const confirmar =
      window.confirm(
        `Deseja realmente remover ${policial.qra || "este policial"} do efetivo?`
      )

    if (!confirmar) {
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/admin/efetivo/${policial.discord_id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      )

      const data =
        await response.json()

      if (!response.ok) {
        alert(
          data.message ||
            "Não foi possível remover o policial."
        )

        return
      }

      setPoliciais((anteriores) =>
        anteriores.filter(
          (item) =>
            item.discord_id !==
            policial.discord_id
        )
      )
    } catch (error) {
      console.error(error)

      alert(
        "Não foi possível conectar ao servidor."
      )
    }
  }

  /* =========================================
     CONTADORES
  ========================================= */

  const total =
    policiais.length

  const ativos =
    policiais.filter(
      (item) =>
        item.situacao === "Ativo"
    ).length

  const afastados =
    policiais.filter(
      (item) =>
        item.situacao === "Ausente" ||
        item.situacao === "Afastado"
    ).length

  const inativos =
    policiais.filter(
      (item) =>
        item.situacao === "Inativo"
    ).length

  /* =========================================
     SUBDIVISÕES DISPONÍVEIS
  ========================================= */

  const subdivisoesDisponiveis =
    useMemo(() => {
      return [
        ...new Set(
          policiais
            .map(
              (item) =>
                item.subdivisao
            )
            .filter(Boolean)
        ),
      ] as string[]
    }, [policiais])

  /* =========================================
     FILTRO
  ========================================= */

  const policiaisFiltrados =
    useMemo(() => {
      const texto =
        busca
          .trim()
          .toLowerCase()

      return policiais.filter(
        (policial) => {
          const correspondeBusca =
            !texto ||
            policial.qra
              ?.toLowerCase()
              .includes(texto) ||
            policial.rg
              ?.toLowerCase()
              .includes(texto) ||
            policial.patente
              ?.toLowerCase()
              .includes(texto) ||
            policial.usuario?.nome
              ?.toLowerCase()
              .includes(texto) ||
            policial.usuario?.username
              ?.toLowerCase()
              .includes(texto)

          const correspondeSituacao =
            filtroSituacao === "Todos" ||
            policial.situacao ===
              filtroSituacao

          const correspondeSubdivisao =
            filtroSubdivisao === "Todas" ||
            policial.subdivisao ===
              filtroSubdivisao

          return (
            correspondeBusca &&
            correspondeSituacao &&
            correspondeSubdivisao
          )
        }
      )
    }, [
      policiais,
      busca,
      filtroSituacao,
      filtroSubdivisao,
    ])

  /* =========================================
     STATUS CLASS
  ========================================= */

  function statusClass(
    valor: string
  ) {
    if (valor === "Ativo") {
      return "active"
    }

    if (
      valor === "Ausente" ||
      valor === "Afastado"
    ) {
      return "away"
    }

    return "inactive"
  }

  return (
    <main className="gestao-efetivo-page">

      {/* VOLTAR */}

      <Link
        to="/painel"
        className="gestao-efetivo-back"
      >
        <ArrowLeft size={17} />
        Voltar ao painel
      </Link>

      <div className="gestao-efetivo-container">

        {/* ===================================
            HEADER
        =================================== */}

        <header className="gestao-efetivo-header">

          <div>
            <span>
              ADMINISTRAÇÃO
            </span>

            <h1>
              Gestão de Efetivo
            </h1>

            <p>
              Cadastre, atualize e acompanhe os
              membros ativos da corporação.
            </p>
          </div>

          <button
            type="button"
            onClick={abrirCadastro}
            className="gestao-efetivo-new"
          >
            <Plus size={18} />
            Cadastrar Policial
          </button>

        </header>

        {/* ===================================
            CARDS
        =================================== */}

        <section className="gestao-efetivo-stats">

          <article className="gestao-stat-card">

            <div className="gestao-stat-icon">
              <Users size={25} />
            </div>

            <div>
              <strong>
                {total}
              </strong>

              <span>
                Total no efetivo
              </span>
            </div>

          </article>

          <article className="gestao-stat-card">

            <div className="gestao-stat-icon active">
              <CheckCircle2 size={25} />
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

          <article className="gestao-stat-card">

            <div className="gestao-stat-icon away">
              <Shield size={25} />
            </div>

            <div>
              <strong>
                {afastados}
              </strong>

              <span>
                Ausentes / Afastados
              </span>
            </div>

          </article>

          <article className="gestao-stat-card">

            <div className="gestao-stat-icon inactive">
              <XCircle size={25} />
            </div>

            <div>
              <strong>
                {inativos}
              </strong>

              <span>
                Inativos
              </span>
            </div>

          </article>

        </section>

        {/* ===================================
            LISTA
        =================================== */}

        <section className="gestao-efetivo-panel">

          {/* CABEÇALHO LISTA */}

          <div className="gestao-efetivo-panel-header">

            <div>
              <h2>
                Efetivo cadastrado
              </h2>

              <p>
                {policiaisFiltrados.length} membro(s) exibido(s)
              </p>
            </div>

            {/* FILTROS */}

            <div className="gestao-filters">

              <div className="gestao-search">

                <Search size={17} />

                <input
                  type="text"
                  value={busca}
                  onChange={(event) =>
                    setBusca(
                      event.target.value
                    )
                  }
                  placeholder="Buscar QRA, RG, patente ou Discord..."
                />

              </div>

              <select
                value={filtroSituacao}
                onChange={(event) =>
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

              <select
                value={filtroSubdivisao}
                onChange={(event) =>
                  setFiltroSubdivisao(
                    event.target.value
                  )
                }
              >
                <option value="Todas">
                  Todas as subdivisões
                </option>

                {subdivisoesDisponiveis.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>

            </div>

          </div>

          {/* CONTEÚDO */}

          {carregando ? (
            <div className="gestao-empty">
              Carregando efetivo...
            </div>
          ) : policiaisFiltrados.length === 0 ? (
            <div className="gestao-empty">

              <div className="gestao-empty-icon">
                <Users size={27} />
              </div>

              <strong>
                Nenhum policial encontrado
              </strong>

              <p>
                Cadastre um policial ou altere os
                filtros de busca.
              </p>

            </div>
          ) : (
            <div className="gestao-table-wrapper">

              <table className="gestao-table">

                <thead>
                  <tr>
                    <th>
                      Policial
                    </th>

                    <th>
                      QRA
                    </th>

                    <th>
                      RG
                    </th>

                    <th>
                      Patente
                    </th>

                    <th>
                      Subdivisão
                    </th>

                    <th>
                      Situação
                    </th>

                    <th>
                      Ações
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {policiaisFiltrados.map(
                    (policial) => (

                      <tr
                        key={
                          policial.discord_id
                        }
                      >

                        {/* DISCORD */}

                        <td>

                          <div className="gestao-member">

                            {policial.usuario?.avatar ? (
                              <img
                                src={
                                  policial
                                    .usuario
                                    .avatar
                                }
                                alt={
                                  policial
                                    .usuario
                                    .nome
                                }
                              />
                            ) : (
                              <div className="gestao-member-avatar">
                                {(
                                  policial.usuario
                                    ?.nome ||
                                  policial.qra ||
                                  "?"
                                )
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}

                            <div>

                              <strong>
                                {policial.usuario
                                  ?.nome ||
                                  policial.qra ||
                                  "Usuário"}
                              </strong>

                              <span>
                                {policial.usuario
                                  ?.username
                                  ? `@${policial.usuario.username}`
                                  : policial.discord_id}
                              </span>

                            </div>

                          </div>

                        </td>

                        {/* QRA */}

                        <td>
                          <strong>
                            {policial.qra ||
                              "-"}
                          </strong>
                        </td>

                        {/* RG */}

                        <td>
                          <div className="gestao-rg">
                            <Hash size={14} />

                            {policial.rg ||
                              "-"}
                          </div>
                        </td>

                        {/* PATENTE */}

                        <td>
                          <span className="gestao-rank">
                            {policial.patente ||
                              "-"}
                          </span>
                        </td>

                        {/* SUBDIVISÃO */}

                        <td>

                          <div className="gestao-unit">

                            <Building2 size={15} />

                            {policial.subdivisao ||
                              "Sem subdivisão"}

                          </div>

                        </td>

                        {/* SITUAÇÃO */}

                        <td>
                          <span
                            className={`gestao-status ${statusClass(
                              policial.situacao
                            )}`}
                          >
                            {policial.situacao}
                          </span>
                        </td>

                        {/* AÇÕES */}

                        <td>

                          <div className="gestao-actions">

                            <button
                              type="button"
                              className="gestao-edit"
                              onClick={() =>
                                abrirEdicao(
                                  policial
                                )
                              }
                            >
                              <Edit3 size={15} />
                              Editar
                            </button>

                            <button
                              type="button"
                              className="gestao-remove"
                              onClick={() =>
                                removerPolicial(
                                  policial
                                )
                              }
                            >
                              <X size={15} />
                            </button>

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
          MODAL CADASTRAR / EDITAR
      ===================================== */}

      {modalAberto && (
        <div
          className="gestao-modal-overlay"
          onClick={fecharModal}
        >

          <div
            className="gestao-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="gestao-modal-close"
              onClick={fecharModal}
            >
              <X size={19} />
            </button>

            <span className="gestao-modal-label">
              GESTÃO DE EFETIVO
            </span>

            <h2>
              {editando
                ? "Editar policial"
                : "Cadastrar policial"}
            </h2>

            <p className="gestao-modal-description">
              {editando
                ? "Atualize os dados administrativos do membro."
                : "Informe o Discord ID e os dados do policial para adicioná-lo ao efetivo."}
            </p>

            {/* DISCORD ID */}

            <label className="gestao-field">

              <span>
                Discord ID *
              </span>

              <input
                type="text"
                value={discordId}
                onChange={(event) =>
                  setDiscordId(
                    event.target.value
                  )
                }
                disabled={
                  editando !== null
                }
                placeholder="Ex: 585239387890122780"
              />

              {editando && (
                <small>
                  O Discord ID não pode ser alterado durante a edição.
                </small>
              )}

            </label>

            {/* QRA + RG */}

            <div className="gestao-form-grid">

              <label className="gestao-field">

                <span>
                  QRA *
                </span>

                <input
                  type="text"
                  value={qra}
                  onChange={(event) =>
                    setQra(
                      event.target.value
                    )
                  }
                  placeholder="Ex: Aposented'"
                />

              </label>

              <label className="gestao-field">

                <span>
                  RG *
                </span>

                <input
                  type="text"
                  value={rg}
                  onChange={(event) =>
                    setRg(
                      event.target.value
                    )
                  }
                  placeholder="Ex: 5395"
                />

              </label>

            </div>

            {/* PATENTE */}

            <label className="gestao-field">

              <span>
                Patente *
              </span>

              <select
                value={patente}
                onChange={(event) =>
                  setPatente(
                    event.target.value
                  )
                }
              >
                <option value="">
                  Selecione a patente
                </option>

                <option value="Recruta">
                  Recruta
                </option>

                <option value="Soldado">
                  Soldado
                </option>

                <option value="Cabo">
                  Cabo
                </option>

                <option value="3º Sargento">
                  3º Sargento
                </option>

                <option value="2º Sargento">
                  2º Sargento
                </option>

                <option value="1º Sargento">
                  1º Sargento
                </option>

                <option value="Sub-Tenente">
                  Sub-Tenente
                </option>

                <option value="Aspirante a Oficial">
                  Aspirante a Oficial
                </option>

                <option value="2º Tenente">
                  2º Tenente
                </option>

                <option value="1º Tenente">
                  1º Tenente
                </option>

                <option value="Capitão">
                  Capitão
                </option>

                <option value="Major">
                  Major
                </option>

                <option value="Tenente Coronel">
                  Tenente Coronel
                </option>

                <option value="Coronel">
                  Coronel
                </option>
              </select>

            </label>

            {/* SUBDIVISÃO */}

            <label className="gestao-field">

              <span>
                Subdivisão
              </span>

              <select
                value={subdivisao}
                onChange={(event) =>
                  setSubdivisao(
                    event.target.value
                  )
                }
              >
                <option value="">
                  Sem subdivisão
                </option>

                <option value="BEPI">
                  BEPI
                </option>

                <option value="COTAR">
                  COTAR
                </option>

                <option value="CPRAIO">
                  CPRAIO
                </option>

                <option value="BPRAIO">
                  BPRAIO
                </option>

                <option value="CIOPAER">
                  CIOPAER
                </option>
              </select>

            </label>

            {/* SITUAÇÃO */}

            <label className="gestao-field">

              <span>
                Situação
              </span>

              <select
                value={situacao}
                onChange={(event) =>
                  setSituacao(
                    event.target.value
                  )
                }
              >
                <option value="Ativo">
                  Ativo
                </option>

                <option value="Ausente">
                  Ausente
                </option>

                <option value="Afastado">
                  Afastado
                </option>

                <option value="Inativo">
                  Inativo
                </option>
              </select>

            </label>

            {/* AÇÕES */}

            <div className="gestao-modal-actions">

              <button
                type="button"
                className="gestao-modal-cancel"
                onClick={fecharModal}
                disabled={salvando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="gestao-modal-submit"
                onClick={salvarPolicial}
                disabled={salvando}
              >
                {salvando
                  ? "Salvando..."
                  : editando
                  ? "Salvar alterações"
                  : "Cadastrar policial"}
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  )
}

export default GestaoEfetivo