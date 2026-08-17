import "./Header.css"
import { LogIn } from "lucide-react"
import brasao from "../assets/brasao-pmce.png"
import { Link } from "react-router-dom"

function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <div className="brand">
          <div className="brand-logo">
  <img src={brasao} alt="Brasão da corporação" />
</div>

          <div className="brand-text">
            <strong>PMCE</strong>
            <span>Corporação</span>
          </div>
        </div>

        <nav className="nav">
  <a href="#inicio">Início</a>
  <a href="#corporacao">Corporação</a>
  <a href="#subdivisoes">Subdivisões</a>
  <a href="#hierarquia">Hierarquia</a>
  <a href="#pilares">Pilares</a>
  <a href="#contato">Contato</a>
</nav>

        <div className="header-actions">
          <span className="fictional-badge">
            Site fictício para MTA
          </span>

          <Link to="/login" className="login-button">
  <LogIn size={16} />
  Entrar
</Link>
        </div>
      </div>
    </header>
  )
}

export default Header