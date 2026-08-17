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
  Camera,
  ClipboardList,
  Eye,
  Image,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react"

import "./Apreensoes.css"


type Apreensao = {
  id: number

  protocolo: string

  responsavel_id: string
  responsavel_nome: string

  suspeito_nome: string | null
  suspeito_rg: string | null

  local: string
  tipo: string

  itens: string
  equipe: string | null

  observacoes: string | null

  foto_individuo: string | null
  foto_inventario: string | null

  status: string

  criado_em: string
}


function Apreensoes() {

  /* =========================================
     LISTAGEM
  ========================================= */

  const [
    apreensoes,
    setApreensoes,
  ] = useState<Apreensao[]>([])

  const [
    carregando,
    setCarregando,
  ] = useState(true)

  const [
    busca,
    setBusca,
  ] = useState("")


  /* =========================================
     MODAIS
  ========================================= */

  const [
    modalNova,
    setModalNova,
  ] = useState(false)

  const [
    detalhes,
    setDetalhes,
  ] = useState<Apreensao | null>(
    null
  )


  /* =========================================
     SALVAMENTO
  ========================================= */

  const [
    salvando,
    setSalvando,
  ] = useState(false)


  /* =========================================
     FORMULÁRIO
  ========================================= */

  const [
    suspeitoNome,
    setSuspeitoNome,
  ] = useState("")

  const [
    suspeitoRg,
    setSuspeitoRg,
  ] = useState("")

  const [
    local,
    setLocal,
  ] = useState("")

  const [
    tipo,
    setTipo,
  ] = useState("")

  const [
    itens,
    setItens,
  ] = useState("")

  const [
    equipe,
    setEquipe,
  ] = useState("")

  const [
    observacoes,
    setObservacoes,
  ] = useState("")


  /* =========================================
     FOTOS
  ========================================= */

  const [
    fotoIndividuo,
    setFotoIndividuo,
  ] = useState<File | null>(
    null
  )

  const [
    fotoInventario,
    setFotoInventario,
  ] = useState<File | null>(
    null
  )

  const [
    previewIndividuo,
    setPreviewIndividuo,
  ] = useState<string | null>(
    null
  )

  const [
    previewInventario,
    setPreviewInventario,
  ] = useState<string | null>(
    null
  )


  /* =========================================
     CARREGAR APREENSÕES
  ========================================= */

  async function carregarApreensoes() {

    try {

      const response =
        await fetch(
          `${API_URL}/api/apreensoes`,
          {
            credentials:
              "include",
          }
        )

      if (
        !response.ok
      ) {
        console.error(
          "Erro ao carregar apreensões."
        )

        return
      }

      const data =
        await response.json()

      setApreensoes(
        data
      )

    } catch (error) {

      console.error(
        "Erro ao carregar apreensões:",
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
      carregarApreensoes()
    },
    []
  )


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

        if (
          !texto
        ) {
          return apreensoes
        }

        return apreensoes.filter(
          (item) =>

            item.protocolo
              .toLowerCase()
              .includes(
                texto
              ) ||

            item.responsavel_nome
              .toLowerCase()
              .includes(
                texto
              ) ||

            item.suspeito_nome
              ?.toLowerCase()
              .includes(
                texto
              ) ||

            item.suspeito_rg
              ?.toLowerCase()
              .includes(
                texto
              ) ||

            item.local
              .toLowerCase()
              .includes(
                texto
              ) ||

            item.tipo
              .toLowerCase()
              .includes(
                texto
              )

        )

      },
      [
        busca,
        apreensoes,
      ]
    )


  /* =========================================
     FORMATAR DATA
  ========================================= */

  function formatarData(
    data: string
  ) {

    if (
      !data
    ) {
      return "-"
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
     LIMPAR FORMULÁRIO
  ========================================= */

  function limparFormulario() {

    setSuspeitoNome("")
    setSuspeitoRg("")

    setLocal("")
    setTipo("")

    setItens("")
    setEquipe("")

    setObservacoes("")

    setFotoIndividuo(
      null
    )

    setFotoInventario(
      null
    )

    setPreviewIndividuo(
      null
    )

    setPreviewInventario(
      null
    )
  }


  /* =========================================
     FECHAR MODAL
  ========================================= */

  function fecharNova() {

    if (
      salvando
    ) {
      return
    }

    setModalNova(
      false
    )

    limparFormulario()
  }


  /* =========================================
     FOTO INDIVÍDUO
  ========================================= */

  function selecionarFotoIndividuo(
    arquivo:
      File | undefined
  ) {

    if (
      !arquivo
    ) {
      return
    }

    if (
      arquivo.size >
      5 *
        1024 *
        1024
    ) {
      alert(
        "A foto do indivíduo deve ter no máximo 5 MB."
      )

      return
    }

    setFotoIndividuo(
      arquivo
    )

    const url =
      URL.createObjectURL(
        arquivo
      )

    setPreviewIndividuo(
      url
    )
  }


  /* =========================================
     FOTO INVENTÁRIO
  ========================================= */

  function selecionarFotoInventario(
    arquivo:
      File | undefined
  ) {

    if (
      !arquivo
    ) {
      return
    }

    if (
      arquivo.size >
      5 *
        1024 *
        1024
    ) {
      alert(
        "A foto do inventário deve ter no máximo 5 MB."
      )

      return
    }

    setFotoInventario(
      arquivo
    )

    const url =
      URL.createObjectURL(
        arquivo
      )

    setPreviewInventario(
      url
    )
  }


  /* =========================================
     SALVAR APREENSÃO
  ========================================= */

  async function salvarApreensao() {

    if (
      !local.trim()
    ) {
      alert(
        "Informe o local da ocorrência."
      )

      return
    }

    if (
      !tipo.trim()
    ) {
      alert(
        "Informe o tipo da apreensão."
      )

      return
    }

    if (
      !itens.trim()
    ) {
      alert(
        "Informe os itens apreendidos."
      )

      return
    }

    try {

      setSalvando(
        true
      )

      const formData =
        new FormData()


      formData.append(
        "suspeito_nome",
        suspeitoNome.trim()
      )

      formData.append(
        "suspeito_rg",
        suspeitoRg.trim()
      )

      formData.append(
        "local",
        local.trim()
      )

      formData.append(
        "tipo",
        tipo.trim()
      )

      formData.append(
        "itens",
        itens.trim()
      )

      formData.append(
        "equipe",
        equipe.trim()
      )

      formData.append(
        "observacoes",
        observacoes.trim()
      )


      /* ==============================
         IMAGENS
      ============================== */

      if (
        fotoIndividuo
      ) {
        formData.append(
          "foto_individuo",
          fotoIndividuo
        )
      }

      if (
        fotoInventario
      ) {
        formData.append(
          "foto_inventario",
          fotoInventario
        )
      }


      const response =
        await fetch(
          `${API_URL}/api/apreensoes`,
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


      if (
        !response.ok
      ) {

        alert(
          data.message ||
            "Não foi possível registrar a apreensão."
        )

        return
      }


      await carregarApreensoes()


      setModalNova(
        false
      )

      limparFormulario()


    } catch (error) {

      console.error(
        "Erro ao registrar apreensão:",
        error
      )

      alert(
        "Erro ao conectar com o servidor."
      )

    } finally {

      setSalvando(
        false
      )

    }
  }


  return (

    <main className="apreensoes-page">

      {/* =====================================
          VOLTAR
      ===================================== */}

      <Link
        to="/painel"
        className="apreensoes-back"
      >

        <ArrowLeft
          size={17}
        />

        Voltar ao painel

      </Link>


      <div className="apreensoes-container">


        {/* =====================================
            HEADER
        ===================================== */}

        <header className="apreensoes-header">

          <div>

            <span>
              OPERACIONAL
            </span>

            <h1>
              Apreensões
            </h1>

            <p>
              Registre e consulte apreensões
              realizadas durante ocorrências
              operacionais.
            </p>

          </div>


          <button
            type="button"
            className="apreensoes-new"
            onClick={() =>
              setModalNova(
                true
              )
            }
          >

            <Plus
              size={18}
            />

            Nova apreensão

          </button>

        </header>


        {/* =====================================
            RESUMO
        ===================================== */}

        <section className="apreensoes-summary">

          <article className="apreensoes-summary-card">

            <div className="apreensoes-summary-icon">

              <ClipboardList
                size={24}
              />

            </div>


            <div>

              <strong>
                {
                  apreensoes.length
                }
              </strong>

              <span>
                Registros totais
              </span>

            </div>

          </article>


          <article className="apreensoes-summary-card">

            <div className="apreensoes-summary-icon">

              <Camera
                size={24}
              />

            </div>


            <div>

              <strong>

                {
                  apreensoes.filter(
                    (item) =>
                      item.foto_individuo ||
                      item.foto_inventario
                  ).length
                }

              </strong>

              <span>
                Registros com imagens
              </span>

            </div>

          </article>

        </section>


        {/* =====================================
            HISTÓRICO
        ===================================== */}

        <section className="apreensoes-panel">

          <div className="apreensoes-panel-header">

            <div>

              <h2>
                Histórico de apreensões
              </h2>

              <p>
                {
                  filtradas.length
                }{" "}
                registro(s) encontrado(s)
              </p>

            </div>


            <div className="apreensoes-search">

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
                placeholder="Buscar protocolo, suspeito, RG, local..."
              />

            </div>

          </div>


          {carregando ? (

            <div className="apreensoes-empty">

              Carregando apreensões...

            </div>

          ) : filtradas.length === 0 ? (

            <div className="apreensoes-empty">

              <ClipboardList
                size={30}
              />

              <strong>
                Nenhuma apreensão encontrada
              </strong>

              <p>
                Registre uma nova apreensão
                para começar o histórico.
              </p>

            </div>

          ) : (

            <div className="apreensoes-table-wrapper">

              <table className="apreensoes-table">

                <thead>

                  <tr>

                    <th>
                      Protocolo
                    </th>

                    <th>
                      Responsável
                    </th>

                    <th>
                      Suspeito
                    </th>

                    <th>
                      Tipo
                    </th>

                    <th>
                      Local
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

                            <strong className="apreensoes-protocolo">

                              {
                                item.protocolo
                              }

                            </strong>

                          </td>


                          <td>

                            <strong>

                              {
                                item.responsavel_nome
                              }

                            </strong>

                          </td>


                          <td>

                            <strong>

                              {
                                item.suspeito_nome ||
                                "Não informado"
                              }

                            </strong>


                            {
                              item.suspeito_rg && (

                                <span className="apreensoes-table-sub">

                                  RG{" "}
                                  {
                                    item.suspeito_rg
                                  }

                                </span>

                              )
                            }

                          </td>


                          <td>

                            <span className="apreensoes-type">

                              {
                                item.tipo
                              }

                            </span>

                          </td>


                          <td>

                            {
                              item.local
                            }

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
                              className="apreensoes-view"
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

          )}

        </section>

      </div>


      {/* =====================================
          MODAL NOVA APREENSÃO
      ===================================== */}

      {
        modalNova && (

          <div
            className="apreensoes-modal-overlay"
            onClick={
              fecharNova
            }
          >

            <div
              className="apreensoes-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="apreensoes-modal-close"
                onClick={
                  fecharNova
                }
              >

                <X
                  size={19}
                />

              </button>


              <span className="apreensoes-modal-label">
                REGISTRO OPERACIONAL
              </span>


              <h2>
                Nova apreensão
              </h2>


              <p className="apreensoes-modal-description">

                Registre os dados da ocorrência,
                do indivíduo e os materiais
                apreendidos.

              </p>


              {/* =================================
                  INDIVÍDUO
              ================================= */}

              <div className="apreensoes-form-grid">

                <label className="apreensoes-field">

                  <span>
                    Nome do indivíduo
                  </span>

                  <input
                    type="text"
                    value={
                      suspeitoNome
                    }
                    onChange={(
                      event
                    ) =>
                      setSuspeitoNome(
                        event.target.value
                      )
                    }
                    placeholder="Ex: João Silva"
                  />

                </label>


                <label className="apreensoes-field">

                  <span>
                    RG / ID do indivíduo
                  </span>

                  <input
                    type="text"
                    value={
                      suspeitoRg
                    }
                    onChange={(
                      event
                    ) =>
                      setSuspeitoRg(
                        event.target.value
                      )
                    }
                    placeholder="Ex: 1234"
                  />

                </label>

              </div>


              {/* =================================
                  FOTOS
              ================================= */}

              <div className="apreensoes-upload-grid">


                {/* FOTO INDIVÍDUO */}

                <div className="apreensoes-upload-card">

                  <div className="apreensoes-upload-title">

                    <Camera
                      size={18}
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
                    previewIndividuo ? (

                      <div className="apreensoes-preview">

                        <img
                          src={
                            previewIndividuo
                          }
                          alt="Prévia do indivíduo"
                        />


                        <button
                          type="button"
                          onClick={() => {

                            setFotoIndividuo(
                              null
                            )

                            setPreviewIndividuo(
                              null
                            )

                          }}
                        >

                          <X
                            size={15}
                          />

                        </button>

                      </div>

                    ) : (

                      <label className="apreensoes-upload-area">

                        <Upload
                          size={24}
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
                            selecionarFotoIndividuo(
                              event.target.files?.[0]
                            )
                          }
                        />

                      </label>

                    )
                  }

                </div>


                {/* FOTO INVENTÁRIO */}

                <div className="apreensoes-upload-card">

                  <div className="apreensoes-upload-title">

                    <Image
                      size={18}
                    />

                    <div>

                      <strong>
                        Foto do inventário
                      </strong>

                      <span>
                        JPG, PNG ou WEBP · Máx. 5 MB
                      </span>

                    </div>

                  </div>


                  {
                    previewInventario ? (

                      <div className="apreensoes-preview">

                        <img
                          src={
                            previewInventario
                          }
                          alt="Prévia do inventário"
                        />


                        <button
                          type="button"
                          onClick={() => {

                            setFotoInventario(
                              null
                            )

                            setPreviewInventario(
                              null
                            )

                          }}
                        >

                          <X
                            size={15}
                          />

                        </button>

                      </div>

                    ) : (

                      <label className="apreensoes-upload-area">

                        <Upload
                          size={24}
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
                            selecionarFotoInventario(
                              event.target.files?.[0]
                            )
                          }
                        />

                      </label>

                    )
                  }

                </div>

              </div>


              {/* =================================
                  OCORRÊNCIA
              ================================= */}

              <label className="apreensoes-field">

                <span>
                  Local da ocorrência *
                </span>

                <input
                  type="text"
                  value={
                    local
                  }
                  onChange={(
                    event
                  ) =>
                    setLocal(
                      event.target.value
                    )
                  }
                  placeholder="Ex: Los Santos - Centro"
                />

              </label>


              <label className="apreensoes-field">

                <span>
                  Tipo da apreensão *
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

                  <option value="Armas e munições">
                    Armas e munições
                  </option>

                  <option value="Entorpecentes">
                    Entorpecentes
                  </option>

                  <option value="Veículo">
                    Veículo
                  </option>

                  <option value="Dinheiro ilícito">
                    Dinheiro ilícito
                  </option>

                  <option value="Materiais diversos">
                    Materiais diversos
                  </option>

                  <option value="Outros">
                    Outros
                  </option>

                </select>

              </label>


              <label className="apreensoes-field">

                <span>
                  Itens apreendidos *
                </span>

                <textarea
                  value={
                    itens
                  }
                  onChange={(
                    event
                  ) =>
                    setItens(
                      event.target.value
                    )
                  }
                  placeholder={
                    "Ex:\nPistola .45 - 1 unidade\nMunição .45 - 37 unidades\nDinheiro - R$ 25.000"
                  }
                  rows={6}
                />

              </label>


              <label className="apreensoes-field">

                <span>
                  Equipe envolvida
                </span>

                <textarea
                  value={
                    equipe
                  }
                  onChange={(
                    event
                  ) =>
                    setEquipe(
                      event.target.value
                    )
                  }
                  placeholder={
                    "Ex:\nCEL | Aposented'\nCB | Fulano\nSD | Ciclano"
                  }
                  rows={4}
                />

              </label>


              <label className="apreensoes-field">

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
                  placeholder="Informações adicionais sobre a ocorrência..."
                  rows={4}
                />

              </label>


              {/* =================================
                  AÇÕES
              ================================= */}

              <div className="apreensoes-modal-actions">

                <button
                  type="button"
                  className="apreensoes-cancel"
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
                  className="apreensoes-submit"
                  onClick={
                    salvarApreensao
                  }
                  disabled={
                    salvando
                  }
                >

                  {
                    salvando
                      ? "Registrando..."
                      : "Registrar apreensão"
                  }

                </button>

              </div>

            </div>

          </div>

        )
      }


      {/* =====================================
          MODAL DETALHES
      ===================================== */}

      {
        detalhes && (

          <div
            className="apreensoes-modal-overlay"
            onClick={() =>
              setDetalhes(
                null
              )
            }
          >

            <div
              className="apreensoes-modal"
              onClick={(
                event
              ) =>
                event.stopPropagation()
              }
            >

              <button
                type="button"
                className="apreensoes-modal-close"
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


              <span className="apreensoes-modal-label">
                REGISTRO OPERACIONAL
              </span>


              <h2>
                {
                  detalhes.protocolo
                }
              </h2>


              {/* =================================
                  INFORMAÇÕES
              ================================= */}

              <div className="apreensoes-details-grid">

                <div>

                  <span>
                    Responsável
                  </span>

                  <strong>

                    {
                      detalhes.responsavel_nome
                    }

                  </strong>

                </div>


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


                <div>

                  <span>
                    Indivíduo
                  </span>

                  <strong>

                    {
                      detalhes.suspeito_nome ||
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
                      detalhes.suspeito_rg ||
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
                    Local
                  </span>

                  <strong>

                    {
                      detalhes.local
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
                        detalhes.criado_em
                      )
                    }

                  </strong>

                </div>

              </div>


              {/* =================================
                  IMAGENS
              ================================= */}

              <div className="apreensoes-images">


                <div>

                  <span>
                    Foto do indivíduo
                  </span>


                  {
                    detalhes.foto_individuo ? (

                      <img
                        src={
                          `${API_URL}${detalhes.foto_individuo}`
                        }
                        alt="Foto do indivíduo"
                      />

                    ) : (

                      <div className="apreensoes-image-empty">

                        <Camera
                          size={22}
                        />

                        Nenhuma imagem registrada.

                      </div>

                    )
                  }

                </div>


                <div>

                  <span>
                    Foto do inventário
                  </span>


                  {
                    detalhes.foto_inventario ? (

                      <img
                        src={
                          `${API_URL}${detalhes.foto_inventario}`
                        }
                        alt="Foto do inventário"
                      />

                    ) : (

                      <div className="apreensoes-image-empty">

                        <Image
                          size={22}
                        />

                        Nenhuma imagem registrada.

                      </div>

                    )
                  }

                </div>

              </div>


              {/* =================================
                  ITENS
              ================================= */}

              <div className="apreensoes-details-block">

                <span>
                  Itens apreendidos
                </span>

                <p>
                  {
                    detalhes.itens
                  }
                </p>

              </div>


              {/* =================================
                  EQUIPE
              ================================= */}

              <div className="apreensoes-details-block">

                <span>
                  Equipe envolvida
                </span>

                <p>

                  {
                    detalhes.equipe ||
                    "Não informada."
                  }

                </p>

              </div>


              {/* =================================
                  OBSERVAÇÕES
              ================================= */}

              <div className="apreensoes-details-block">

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

            </div>

          </div>

        )
      }

    </main>

  )
}


export default Apreensoes