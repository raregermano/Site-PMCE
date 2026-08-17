import {
  ArrowRight,
  FileText,
  LogIn,
  ShieldCheck,
  Users,
  MessageCircle,
  Info,
} from "lucide-react"

import heroImage from "../assets/hero.png"
import "./Hero.css"
import { Link } from "react-router-dom"

function Hero() {
  return (
    <section
      className="hero"
      id="inicio"
      style={{ backgroundImage: `url(${heroImage})` }}
    >
      <div className="hero-overlay"></div>

      <div className="hero-content">
        <span className="hero-badge">
          SISTEMA FICTÍCIO PARA MTA
        </span>

        <h1>
          POLÍCIA MILITAR
          <span>DO CEARÁ</span>
        </h1>

        <p className="hero-description">
          Sistema integrado para gestão da corporação no MTA.
          <br />
          Organização, disciplina e controle em um só lugar.
        </p>

        <div className="hero-buttons">
          <Link to="/login" className="hero-primary">
  <LogIn size={18} />
  Acessar Painel
  <ArrowRight size={17} />
</Link>

          <Link to="/editais" className="hero-secondary">
  <FileText size={18} />
  Ver Editais Abertos
</Link>
        </div>

        <div className="hero-features">

          <div className="feature">
            <div className="feature-icon">
              <Users size={21} />
            </div>

            <div>
              <strong>Gestão completa</strong>
              <span>
                Efetivo, patentes
                <br />
                e promoções.
              </span>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">
              <FileText size={21} />
            </div>

            <div>
              <strong>Editais online</strong>
              <span>
                Inscrições, provas
                <br />
                e resultados.
              </span>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">
              <ShieldCheck size={21} />
            </div>

            <div>
              <strong>Seguro e confiável</strong>
              <span>
                Histórico e registros
                <br />
                do sistema.
              </span>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">
              <MessageCircle size={21} />
            </div>

            <div>
              <strong>Integração Discord</strong>
              <span>
                Login e notificações
                <br />
                automáticas.
              </span>
            </div>
          </div>

        </div>
      </div>

      <div className="hero-disclaimer">
        <div className="disclaimer-icon">
          <Info size={20} />
        </div>

        <div>
          <strong>SITE FICTÍCIO PARA JOGOS</strong>
          <span>Sem vínculo com órgãos públicos reais.</span>
        </div>
      </div>
    </section>
  )
}

export default Hero