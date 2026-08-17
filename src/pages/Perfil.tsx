import API_URL from "../config/api"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Hash,
  Shield,
  User,
} from "lucide-react"

import "./Perfil.css"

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

function Perfil() {
  const navigate = useNavigate()

  const [user, setUser] =
    useState<DiscordUser | null>(null)

  const [perfil, setPerfil] =
    useState<PerfilPolicial | null>(null)

  const [loading, setLoading] =
    useState(true)

  /* =========================================
     CARREGAR PERFIL
  ========================================= */

  useEffect(() => {
    async function carregarPerfil() {
      try {
        /*
         * Primeiro buscamos o usuário
         * autenticado pelo Discord.
         */

        const authResponse = await fetch(
          `${API_URL}/auth/me`,
          {
            credentials: "include",
          }
        )

        if (!authResponse.ok) {
          navigate("/login")
          return
        }

        const authData =
          await authResponse.json()

        setUser(authData.user)

        /*
         * Agora buscamos os dados
         * policiais cadastrados.
         */

        const perfilResponse = await fetch(
          `${API_URL}/api/perfil`,
          {
            credentials: "include",
          }
        )

        if (perfilResponse.ok) {
          const perfilData =
            await perfilResponse.json()

          setPerfil(perfilData)
        }
      } catch (error) {
        console.error(
          "Erro ao carregar perfil:",
          error
        )
      } finally {
        setLoading(false)
      }
    }

    carregarPerfil()
  }, [navigate])

  /* =========================================
     LOADING
  ========================================= */

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f7fb",
          color: "#667085",
        }}
      >
        Carregando perfil...
      </main>
    )
  }

  if (!user) {
    return null
  }

  /* =========================================
     DADOS
  ========================================= */

  const nome =
    user.globalName ||
    user.username

  const inicial =
    nome.charAt(0).toUpperCase()

  /* =========================================
     RETURN
  ========================================= */

  return (
    <main className="profile-page">

      {/* VOLTAR */}

      <Link
        to="/painel"
        className="profile-back"
      >
        <ArrowLeft size={17} />

        Voltar ao painel
      </Link>


      <div className="profile-container">

        {/* ===================================
            CABEÇALHO
        =================================== */}

        <div className="profile-page-heading">

          <span>
            MINHA CONTA
          </span>

          <h1>
            Meu Perfil
          </h1>

          <p>
            Consulte suas informações do
            Discord e seus dados dentro da
            corporação.
          </p>

        </div>


        {/* ===================================
            CARD PRINCIPAL
        =================================== */}

        <section className="profile-main-card">

          <div className="profile-cover" />

          <div className="profile-main-content">

            {/* AVATAR */}

            <div className="profile-avatar-wrapper">

              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={nome}
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-avatar-fallback">
                  {inicial}
                </div>
              )}

              <div className="profile-online">
                <BadgeCheck size={17} />
              </div>

            </div>


            {/* NOME */}

            <div className="profile-identity">

              <div>

                <span className="profile-label">
                  PERFIL DA CORPORAÇÃO
                </span>

                <h2>
                  {perfil?.qra || nome}
                </h2>

                <p>
                  @{user.username}
                </p>

              </div>


              {/* SITUAÇÃO */}

              <div
                className={`profile-situation ${
                  perfil?.situacao === "Ativo"
                    ? "active"
                    : ""
                }`}
              >
                <span />

                {perfil?.situacao || "Ativo"}
              </div>

            </div>

          </div>

        </section>


        {/* ===================================
            INFORMAÇÕES
        =================================== */}

        <div className="profile-grid">

          {/* =================================
              DADOS POLICIAIS
          ================================= */}

          <section className="profile-section">

            <div className="profile-section-header">

              <div className="profile-section-icon">
                <Shield size={20} />
              </div>

              <div>
                <h3>
                  Dados Policiais
                </h3>

                <p>
                  Informações registradas no
                  efetivo da corporação.
                </p>
              </div>

            </div>


            <div className="profile-info-grid">

              {/* QRA */}

              <div className="profile-info-item">

                <div className="profile-info-icon">
                  <User size={18} />
                </div>

                <div>
                  <span>
                    QRA
                  </span>

                  <strong>
                    {perfil?.qra ||
                      "Não definido"}
                  </strong>
                </div>

              </div>


              {/* RG */}

              <div className="profile-info-item">

                <div className="profile-info-icon">
                  <Hash size={18} />
                </div>

                <div>
                  <span>
                    RG
                  </span>

                  <strong>
                    {perfil?.rg ||
                      "Não definido"}
                  </strong>
                </div>

              </div>


              {/* PATENTE */}

              <div className="profile-info-item">

                <div className="profile-info-icon">
                  <Shield size={18} />
                </div>

                <div>
                  <span>
                    Patente
                  </span>

                  <strong>
                    {perfil?.patente ||
                      "Não definida"}
                  </strong>
                </div>

              </div>


              {/* SUBDIVISÃO */}

              <div className="profile-info-item">

                <div className="profile-info-icon">
                  <Building2 size={18} />
                </div>

                <div>
                  <span>
                    Subdivisão
                  </span>

                  <strong>
                    {perfil?.subdivisao ||
                      "Não definida"}
                  </strong>
                </div>

              </div>

            </div>

          </section>


          {/* =================================
              CONTA DISCORD
          ================================= */}

          <section className="profile-section">

            <div className="profile-section-header">

              <div className="profile-section-icon">
                <User size={20} />
              </div>

              <div>
                <h3>
                  Conta Discord
                </h3>

                <p>
                  Conta vinculada ao sistema.
                </p>
              </div>

            </div>


            <div className="profile-discord-card">

              {/* AVATAR */}

              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={nome}
                />
              ) : (
                <div className="profile-discord-avatar">
                  {inicial}
                </div>
              )}


              <div>

                <strong>
                  {nome}
                </strong>

                <span>
                  @{user.username}
                </span>

              </div>

            </div>


            {/* DISCORD ID */}

            <div className="profile-discord-id">

              <span>
                Discord ID
              </span>

              <strong>
                {user.id}
              </strong>

            </div>


            {/* VÍNCULO */}

            <div className="profile-linked">

              <BadgeCheck size={17} />

              <div>
                <strong>
                  Conta vinculada
                </strong>

                <span>
                  Autenticação realizada
                  através do Discord.
                </span>
              </div>

            </div>

          </section>

        </div>


        {/* ===================================
            AVISO
        =================================== */}

        <section className="profile-notice">

          <div className="profile-notice-icon">
            <Shield size={19} />
          </div>

          <div>

            <strong>
              Dados da corporação
            </strong>

            <p>
              QRA, RG, patente, subdivisão e
              situação são informações
              administrativas. Alterações
              nesses dados devem ser realizadas
              pela Gestão de Efetivo.
            </p>

          </div>

        </section>

      </div>

    </main>
  )
}

export default Perfil