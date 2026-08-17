import "./Pillars.css"

const pillars = [
  {
    title: "Disciplina",
    description:
      "A base de todas as ações. Organização, responsabilidade e respeito às normas internas.",
  },
  {
    title: "Honra",
    description:
      "Agir com integridade e responsabilidade em todas as atividades dentro do roleplay.",
  },
  {
    title: "Lealdade",
    description:
      "Compromisso com a equipe, com a estrutura da corporação e com seus objetivos.",
  },
  {
    title: "Respeito",
    description:
      "Valorização de cada membro e manutenção de uma convivência organizada e profissional.",
  },
  {
    title: "Excelência",
    description:
      "Busca constante pela evolução, organização e qualidade nas atividades da corporação.",
  },
]

function Pillars() {
  return (
    <section className="pillars" id="pilares">
      <div className="pillars-container">
        <div className="pillars-heading">
          <span>NOSSOS VALORES</span>

          <h2>Princípios que guiam nossa corporação</h2>

          <p>
            Nossa estrutura é baseada em valores que ajudam a manter
            organização, respeito e qualidade dentro do ambiente de roleplay.
          </p>
        </div>

        <div className="pillars-grid">
          {pillars.map((pillar, index) => (
            <article className="pillar-card" key={pillar.title}>
              <div className="pillar-number">
                {String(index + 1).padStart(2, "0")}
              </div>

              <h3>{pillar.title}</h3>

              <p>{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Pillars