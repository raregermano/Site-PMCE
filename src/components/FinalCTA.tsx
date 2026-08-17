import { Link } from "react-router-dom"
import "./FinalCTA.css"

function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="final-cta-container">

        <div className="final-cta-content">
          <span>FAÇA PARTE DA CORPORAÇÃO</span>

          <h2>Pronto para iniciar sua trajetória?</h2>

          <p>
            Acompanhe os processos seletivos, conheça nossas unidades e faça
            parte da experiência da corporação dentro do MTA.
          </p>
        </div>

        <div className="final-cta-actions">
          <Link
            to="/editais"
            className="final-cta-primary"
          >
            Ver Editais Abertos
          </Link>

          <a
            href="/#corporacao"
            className="final-cta-secondary"
          >
            Conhecer a Corporação
          </a>
        </div>

      </div>
    </section>
  )
}

export default FinalCTA