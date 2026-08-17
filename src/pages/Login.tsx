import API_URL from "../config/api"
import { Link } from "react-router-dom"

function Login() {
  const loginComDiscord = () => {
    window.location.href = `${API_URL}/auth/discord`
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f5f7fb",
        padding: "30px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "40px",
          borderRadius: "18px",
          backgroundColor: "#ffffff",
          boxShadow: "0 20px 60px rgba(15, 23, 42, 0.10)",
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: "bold",
            letterSpacing: "1.5px",
            color: "#0866f5",
          }}
        >
          PORTAL DA CORPORAÇÃO
        </span>

        <h1
          style={{
            marginTop: "12px",
            marginBottom: "10px",
            color: "#101828",
          }}
        >
          Área de Login
        </h1>

        <p
          style={{
            marginBottom: "30px",
            color: "#667085",
            lineHeight: "1.6",
          }}
        >
          Entre utilizando sua conta do Discord para acessar o sistema.
        </p>

        <button
          type="button"
          onClick={loginComDiscord}
          style={{
            width: "100%",
            height: "52px",
            border: "none",
            borderRadius: "10px",
            backgroundColor: "#5865F2",
            color: "#ffffff",
            fontSize: "14px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Entrar com Discord
        </button>

        <Link
          to="/"
          style={{
            display: "block",
            marginTop: "24px",
            fontSize: "13px",
            fontWeight: "600",
            color: "#0866f5",
            textDecoration: "none",
          }}
        >
          ← Voltar para o início
        </Link>
      </div>
    </main>
  )
}

export default Login