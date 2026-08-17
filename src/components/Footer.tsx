import { Link } from "react-router-dom"
import brasao from "../assets/brasao-pmce.png"
import "./Footer.css"

function Footer() {
  return (
    <footer className="footer" id="contato">
      <div className="footer-container">

        <div className="footer-main">

          <div className="footer-brand">
            <div className="footer-logo">
              <img
                src={brasao}
                alt="Brasão da corporação"
              />
            </div>

            <div>
              <strong>PMCE</strong>
              <span>Corporação</span>
            </div>

            <p>
              Sistema fictício desenvolvido para servidores de MTA e
              ambientes de roleplay.
            </p>
          </div>

          <div className="footer-column">
            <h3>Navegação</h3>

            <a href="/#inicio">
              Início
            </a>

            <a href="/#corporacao">
              Corporação
            </a>

            <a href="/#subdivisoes">
              Subdivisões
            </a>

            <a href="/#hierarquia">
              Hierarquia
            </a>

            <a href="/#pilares">
              Pilares
            </a>
          </div>

          <div className="footer-column">
            <h3>Corporação</h3>

            <a href="/#corporacao">
              Quem Somos
            </a>

            <a href="/#subdivisoes">
              Nossas Unidades
            </a>

            <a href="/#hierarquia">
              Cadeia de Comando
            </a>

            <a href="/#pilares">
              Nossos Valores
            </a>
          </div>

          <div className="footer-column">
            <h3>Sistema</h3>

            <Link to="/login">
              Acessar Painel
            </Link>

            <Link to="/login">
              Entrar
            </Link>

            <Link to="/editais">
              Editais
            </Link>

            <a href="/#contato">
              Suporte
            </a>
          </div>

        </div>

        <div className="footer-warning">
          <strong>
            Site fictício para MTA e Roleplay
          </strong>

          <p>
            Este projeto não possui vínculo com órgãos públicos reais e todas
            as informações apresentadas fazem parte de um ambiente fictício.
          </p>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 PMCE Corporação — Projeto fictício para jogos.
          </span>

          <span>
            Powered by <strong>LowgerZ Systems</strong>
          </span>
        </div>

      </div>
    </footer>
  )
}

export default Footer