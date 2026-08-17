import {
  Navigate,
  Outlet,
} from "react-router-dom"

import {
  useEffect,
  useState,
} from "react"

import API_URL from "../config/api"


export default function RotaPolicial() {
  const [carregando, setCarregando] =
    useState(true)

  const [autorizado, setAutorizado] =
    useState(false)

  const [autenticado, setAutenticado] =
    useState(true)


  useEffect(() => {
    async function verificar() {
      try {
        const response =
          await fetch(
            `${API_URL}/auth/me`,
            {
              credentials: "include",
              cache: "no-store",
            }
          )

        if (!response.ok) {
          setAutenticado(false)
          return
        }

        const data =
          await response.json()

        if (
          data.authenticated !== true
        ) {
          setAutenticado(false)
          return
        }

        setAutorizado(
          data.permissions?.policial === true
        )

      } catch (error) {
        console.error(
          "Erro ao verificar acesso:",
          error
        )

        setAutenticado(false)

      } finally {
        setCarregando(false)
      }
    }

    verificar()
  }, [])


  if (carregando) {
    return (
      <div className="route-loading">
        Carregando...
      </div>
    )
  }


  if (!autenticado) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }


  if (!autorizado) {
    return (
      <Navigate
        to="/editais"
        replace
      />
    )
  }


  return <Outlet />
}