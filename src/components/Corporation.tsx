import "./Corporation.css"

import bepiLogo from "../assets/subdivisoes/bepi.png"
import cotarLogo from "../assets/subdivisoes/cotar.png"
import cpraioLogo from "../assets/subdivisoes/cpraio.png"
import bpraioLogo from "../assets/subdivisoes/bpraio.png"
import ciopaerLogo from "../assets/subdivisoes/ciopaer.png"
import bepiCapa from "../assets/subdivisoes/bepi-capa.png"
import cotarCapa from "../assets/subdivisoes/cotar-capa.png"
import cpraioCapa from "../assets/subdivisoes/cpraio-capa.png"
import bpraioCapa from "../assets/subdivisoes/bpraio-capa.png"
import ciopaerCapa from "../assets/subdivisoes/ciopaer-capa.png"

import { useState } from "react"
import { X } from "lucide-react"

const divisions = [
  {
    sigla: "BEPI",
    nome: "Batalhão Especializado",
    logo: bepiLogo,
    imagem: bepiCapa,

    comandante: "2º TEN PM | Ribeiro - 15925",
    subcomandante: "SUB-TEN PM | Guilherme - 16087",

    status: "Ativa",

    descricao:
      "Unidade especializada da corporação para ações táticas e operações de maior complexidade dentro do servidor.",

    detalhes:
      "O BEPI atua em situações especiais dentro do ambiente de roleplay, oferecendo suporte tático e participação em operações que exigem maior organização e coordenação.",
  },

  {
    sigla: "COTAR",
    nome: "Comando Tático Rural",
    logo: cotarLogo,
    imagem: cotarCapa,

    comandante: "TEN-CEL PM | StickZK - 5810",
    subcomandante: "TEN-CEL PM | Aguiar - 2516",

    status: "Ativa",

    descricao:
      "Subdivisão voltada para apoio operacional, resposta tática e atuação coordenada em ocorrências especiais.",

    detalhes:
      "O COTAR participa de ações operacionais específicas, apoio a outras unidades e ocorrências que demandam resposta organizada dentro do servidor.",
  },

  {
    sigla: "CPRAIO",
    nome: "Comando de Policiamento RAIO",
    logo: cpraioLogo,
    imagem: cpraioCapa,

    comandante: "CEL PM | Thigas Pinto - 1988",
    subcomandante: "---",

    status: "Ativa",

    descricao:
      "Responsável pela coordenação das unidades RAIO e pelo suporte estratégico às operações da corporação.",

    detalhes:
      "O CPRAIO exerce função de coordenação e organização das atividades relacionadas às unidades RAIO dentro do ambiente fictício do servidor.",
  },

  {
    sigla: "BPRAIO",
    nome: "Batalhão RAIO",
    logo: bpraioLogo,
    imagem: bpraioCapa,

    comandante: "CEL PM | Thigas Pinto - 1988",
    subcomandante: "---",

    status: "Ativa",

    descricao:
      "Unidade de patrulhamento e resposta rápida, com forte presença nas operações realizadas dentro do roleplay.",

    detalhes:
      "O BPRAIO é voltado ao patrulhamento e à resposta rápida em ocorrências, mantendo presença ativa nas operações realizadas pela corporação.",
  },

  {
    sigla: "CIOPAER",
    nome: "Coordenadoria Aérea",
    logo: ciopaerLogo,
    imagem: ciopaerCapa,

    comandante: "---",
    subcomandante: "---",

    status: "Em implantação",

    descricao:
      "Unidade responsável pelo apoio aéreo, observação e suporte às operações realizadas pela corporação no servidor.",

    detalhes:
      "A CIOPAER oferece suporte aéreo às operações, observação, deslocamento e apoio estratégico em situações realizadas dentro do roleplay.",
  },
]

const pracas = [
  "Recruta",
  "Soldado",
  "Cabo",
  "3º Sargento",
  "2º Sargento",
  "1º Sargento",
  "Subtenente",
]

const oficiais = [
  "Aspirante a Oficial",
  "2º Tenente",
  "1º Tenente",
  "Capitão",
  "Major",
  "Tenente-Coronel",
  "Coronel",
]

function Corporation() {
  const [selectedDivision, setSelectedDivision] = useState<
  (typeof divisions)[number] | null
>(null)
  return (
    <section className="corporation" id="corporacao">
      <div className="corporation-container">

        <div className="section-heading">
          <span>CONHEÇA A CORPORAÇÃO</span>

          <h2>Quem somos</h2>

          <p>
            Somos uma corporação fictícia desenvolvida para ambientes de
            MTA e roleplay, com foco em disciplina, hierarquia,
            integração e experiência dentro do servidor.
          </p>
        </div>

        <div className="values-grid">
          <article className="value-card">
            <div className="value-icon">01</div>

            <h3>Organização</h3>

            <p>
              Estrutura interna pensada para facilitar a gestão dos membros,
              unidades, promoções e demais atividades da corporação.
            </p>
          </article>

          <article className="value-card">
            <div className="value-icon">02</div>

            <h3>Disciplina</h3>

            <p>
              Mantemos uma estrutura baseada em responsabilidade, respeito à
              hierarquia e cumprimento das normas internas do roleplay.
            </p>
          </article>

          <article className="value-card">
            <div className="value-icon">03</div>

            <h3>Integração</h3>

            <p>
              Site, Discord e sistemas próprios trabalham juntos para facilitar
              comunicação, registros e administração.
            </p>
          </article>
        </div>

        <div className="divisions-section" id="subdivisoes">
          <div className="section-heading centered">
            <span>ESTRUTURA OPERACIONAL</span>

            <h2>Nossas subdivisões</h2>

            <p>
              Conheça algumas das unidades que compõem a estrutura da
              corporação dentro do servidor.
            </p>
          </div>

          <div className="divisions-grid">
  {divisions.map((division) => (
    <article className="division-card" key={division.sigla}>
      <div className="division-top">
        <div className="division-symbol">
          <img
            src={division.logo}
            alt={`Brasão ${division.sigla}`}
          />
        </div>

        <span>UNIDADE</span>
      </div>

      <h3>{division.sigla}</h3>
      <h4>{division.nome}</h4>

      <p>{division.descricao}</p>

      <button
  type="button"
  className="division-link"
  onClick={() => {
    console.log("Unidade clicada:", division.sigla)
    setSelectedDivision(division)
  }}
>
  Conhecer unidade
  <span>→</span>
</button>
    </article>
  ))}
</div>
        </div>

        <div className="hierarchy-section" id="hierarquia">
  <div className="section-heading centered">
    <span>CADEIA DE COMANDO</span>

    <h2>Nossa hierarquia</h2>

    <p>
      A corporação utiliza uma estrutura hierárquica organizada,
      definindo responsabilidades, níveis de comando e progressão interna.
    </p>
  </div>

  <div className="hierarchy-grid">

    <article className="hierarchy-card">
      <div className="hierarchy-header">
        <div className="hierarchy-number">01</div>

        <div>
          <small>GRUPO</small>
          <h3>Praças</h3>
        </div>
      </div>

      <div className="ranks-list">
        {pracas.map((patente, index) => (
          <div className="rank-item" key={patente}>
            <div className="rank-info">
              <span className="rank-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <strong>{patente}</strong>
            </div>

            <span className="rank-level">
              Nível {index + 1}
            </span>
          </div>
        ))}
      </div>
    </article>

    <article className="hierarchy-card hierarchy-card-highlight">
      <div className="hierarchy-header">
        <div className="hierarchy-number">02</div>

        <div>
          <small>GRUPO</small>
          <h3>Oficiais</h3>
        </div>
      </div>

      <div className="ranks-list">
        {oficiais.map((patente, index) => (
          <div className="rank-item" key={patente}>
            <div className="rank-info">
              <span className="rank-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <strong>{patente}</strong>
            </div>

            <span className="rank-level">
              Nível {index + 1}
            </span>
          </div>
        ))}
      </div>
    </article>

  </div>
</div>

        <div className="fictional-note">
          <strong>Projeto fictício para MTA e roleplay</strong>

          <p>
            Esta estrutura representa exclusivamente a organização utilizada
            dentro do jogo e não possui vínculo com órgãos públicos reais.
          </p>
        </div>

      </div>

      {selectedDivision && (
  <div
    onClick={() => setSelectedDivision(null)}
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 999999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      backgroundColor: "rgba(15, 23, 42, 0.65)",
      backdropFilter: "blur(6px)",
    }}
  >
    {/* CAIXA PRINCIPAL DO MODAL */}
    <div
      onClick={(event) => event.stopPropagation()}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "720px",
        maxHeight: "90vh",
        overflowY: "auto",
        borderRadius: "20px",
        backgroundColor: "#ffffff",
        boxShadow: "0 30px 80px rgba(0, 0, 0, 0.28)",
      }}
    >
      {/* BOTÃO FECHAR */}
      <button
        type="button"
        onClick={() => setSelectedDivision(null)}
        aria-label="Fechar"
        style={{
          position: "absolute",
          top: "16px",
          right: "16px",
          zIndex: 10,
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid rgba(255,255,255,0.4)",
          borderRadius: "10px",
          backgroundColor: "rgba(15, 23, 42, 0.75)",
          color: "#ffffff",
          cursor: "pointer",
          backdropFilter: "blur(8px)",
        }}
      >
        <X size={20} />
      </button>

      {/* IMAGEM ILUSTRATIVA */}
      <div
        style={{
          width: "100%",
          height: "250px",
          overflow: "hidden",
          borderRadius: "20px 20px 0 0",
          backgroundColor: "#eef2f6",
        }}
      >
        <img
          src={selectedDivision.imagem}
          alt={`Imagem ilustrativa ${selectedDivision.sigla}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* CONTEÚDO */}
      <div
        style={{
          padding: "30px",
        }}
      >
        {/* CABEÇALHO DA UNIDADE */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          {/* BRASÃO */}
          <div
            style={{
              width: "90px",
              height: "90px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "8px",
              border: "1px solid #dfe7f3",
              borderRadius: "16px",
              backgroundColor: "#f8faff",
            }}
          >
            <img
              src={selectedDivision.logo}
              alt={`Brasão ${selectedDivision.sigla}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </div>

          {/* NOME */}
          <div>
            <span
              style={{
                fontSize: "10px",
                fontWeight: 800,
                letterSpacing: "1.5px",
                color: "#0866f5",
              }}
            >
              SUBDIVISÃO
            </span>

            <h2
              style={{
                margin: "4px 0 0",
                fontSize: "34px",
                lineHeight: 1,
                color: "#101828",
              }}
            >
              {selectedDivision.sigla}
            </h2>

            <p
              style={{
                margin: "7px 0 0",
                fontSize: "14px",
                color: "#667085",
              }}
            >
              {selectedDivision.nome}
            </p>
          </div>
        </div>

        {/* SOBRE A UNIDADE */}
        <div
          style={{
            marginTop: "26px",
            paddingTop: "24px",
            borderTop: "1px solid #eaecf0",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "16px",
              color: "#101828",
            }}
          >
            Sobre a unidade
          </h3>

          <p
            style={{
              margin: "10px 0 0",
              fontSize: "14px",
              lineHeight: 1.7,
              color: "#667085",
            }}
          >
            {selectedDivision.detalhes}
          </p>
        </div>

        {/* COMANDO */}
        <div
          style={{
            marginTop: "26px",
          }}
        >
          <span
            style={{
              display: "block",
              marginBottom: "12px",
              fontSize: "10px",
              fontWeight: 800,
              letterSpacing: "1.4px",
              color: "#98a2b3",
            }}
          >
            COMANDO DA UNIDADE
          </span>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
            {/* COMANDANTE */}
            <div
              style={{
                padding: "18px",
                border: "1px solid #e4e7ec",
                borderRadius: "12px",
                backgroundColor: "#f8fafc",
              }}
            >
              <span
                style={{
                  display: "block",
                  fontSize: "9px",
                  fontWeight: 800,
                  letterSpacing: "1px",
                  color: "#98a2b3",
                }}
              >
                COMANDANTE
              </span>

              <strong
                style={{
                  display: "block",
                  marginTop: "6px",
                  fontSize: "14px",
                  color: "#101828",
                }}
              >
                {selectedDivision.comandante}
              </strong>
            </div>

            {/* SUBCOMANDANTE */}
            <div
              style={{
                padding: "18px",
                border: "1px solid #e4e7ec",
                borderRadius: "12px",
                backgroundColor: "#f8fafc",
              }}
            >
              <span
                style={{
                  display: "block",
                  fontSize: "9px",
                  fontWeight: 800,
                  letterSpacing: "1px",
                  color: "#98a2b3",
                }}
              >
                SUBCOMANDANTE
              </span>

              <strong
                style={{
                  display: "block",
                  marginTop: "6px",
                  fontSize: "14px",
                  color: "#101828",
                }}
              >
                {selectedDivision.subcomandante}
              </strong>
            </div>
          </div>
        </div>

        {/* INFORMAÇÕES */}
        <div
          style={{
            marginTop: "24px",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}
        >
          <div
            style={{
              padding: "16px",
              border: "1px solid #e4e7ec",
              borderRadius: "10px",
              backgroundColor: "#f8fafc",
            }}
          >
            <span
              style={{
                display: "block",
                fontSize: "9px",
                fontWeight: 800,
                letterSpacing: "1px",
                color: "#98a2b3",
              }}
            >
              AMBIENTE
            </span>

            <strong
              style={{
                display: "block",
                marginTop: "5px",
                fontSize: "13px",
                color: "#344054",
              }}
            >
              MTA / Roleplay
            </strong>
          </div>

          <div
            style={{
              padding: "16px",
              border: "1px solid #e4e7ec",
              borderRadius: "10px",
              backgroundColor: "#f8fafc",
            }}
          >
            <span
              style={{
                display: "block",
                fontSize: "9px",
                fontWeight: 800,
                letterSpacing: "1px",
                color: "#98a2b3",
              }}
            >
              SITUAÇÃO
            </span>

            <strong
  style={{
    display: "block",
    marginTop: "5px",
    fontSize: "13px",
    color:
      selectedDivision.status === "Ativa"
        ? "#16a34a"
        : "#d97706",
  }}
>
  {selectedDivision.status}
</strong>
          </div>
        </div>

        {/* AVISO */}
        <div
          style={{
            marginTop: "18px",
            padding: "14px",
            border: "1px solid #dbe8ff",
            borderRadius: "10px",
            backgroundColor: "#f5f9ff",
            fontSize: "11px",
            lineHeight: 1.6,
            color: "#5270a1",
          }}
        >
          Esta unidade faz parte de uma corporação fictícia utilizada
          exclusivamente dentro do ambiente de MTA e roleplay.
        </div>
      </div>
    </div>
  </div>
)}

    </section>
  )
}

export default Corporation