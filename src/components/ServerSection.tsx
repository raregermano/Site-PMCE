import {
  ExternalLink,
  Gamepad2,
  Radio,
  ShieldCheck,
  Server,
} from "lucide-react"

import legacyLogo from "../assets/legacy-roleplay.png"
import "./ServerSection.css"

function ServerSection() {
  const serverIp = "151.242.227.17:22003"
  const serverConnect = "mtasa://151.242.227.17:22003"
  const discordLink = "https://discord.gg/rplegacy"

  return (
    <section className="server-section">

      {/* =====================================
          CABEÇALHO
      ===================================== */}

      <div className="server-section-header">
        <span>NOSSO SERVIDOR</span>

        <h2>Onde a corporação atua</h2>

        <p>
          Nossa corporação faz parte do Legacy Roleplay,
          um servidor de MTA: San Andreas voltado para
          uma experiência organizada e imersiva de roleplay.
        </p>
      </div>


      {/* =====================================
          CARD DO SERVIDOR
      ===================================== */}

      <div className="server-card">

        {/* IMAGEM */}

        <div className="server-image">

          <img
            src={legacyLogo}
            alt="Legacy Roleplay"
          />

          <div className="server-image-overlay" />

          <div className="server-online">
            <span />
            SERVIDOR ATIVO
          </div>

        </div>


        {/* ===================================
            CONTEÚDO
        =================================== */}

        <div className="server-card-content">

          <span className="server-card-label">
            LEGACY ROLEPLAY
          </span>

          <h3>
            Uma experiência completa de Roleplay
          </h3>

          <p>
            A PMCE integra a estrutura de segurança
            pública do Legacy Roleplay, reunindo
            hierarquia, subdivisões especializadas,
            operações, treinamentos e sistemas próprios
            para organização da corporação.
          </p>


          {/* =================================
              INFORMAÇÕES
          ================================= */}

          <div className="server-features">

            <div className="server-feature">

              <Gamepad2 size={19} />

              <div>
                <strong>
                  MTA: San Andreas
                </strong>

                <span>
                  Plataforma
                </span>
              </div>

            </div>


            <div className="server-feature">

              <ShieldCheck size={19} />

              <div>
                <strong>
                  Roleplay
                </strong>

                <span>
                  Experiência imersiva
                </span>
              </div>

            </div>


            <div className="server-feature">

              <Radio size={19} />

              <div>
                <strong>
                  PMCE
                </strong>

                <span>
                  Corporação integrada
                </span>
              </div>

            </div>

          </div>


          {/* =================================
              IP DO SERVIDOR
          ================================= */}

          <div className="server-address">

            <div className="server-address-icon">
              <Server size={18} />
            </div>

            <div>
              <span>
                ENDEREÇO DO SERVIDOR
              </span>

              <strong>
                {serverIp}
              </strong>
            </div>

          </div>


          {/* =================================
              BOTÕES
          ================================= */}

          <div className="server-card-actions">

            <a
              href={serverConnect}
              className="server-primary-button"
            >
              <Gamepad2 size={16} />

              Conectar ao servidor
            </a>


            <a
              href={discordLink}
              target="_blank"
              rel="noopener noreferrer"
              className="server-secondary-button"
            >
              Entrar no Discord

              <ExternalLink size={15} />
            </a>

          </div>

        </div>

      </div>

    </section>
  )
}

export default ServerSection