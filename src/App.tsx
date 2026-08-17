import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom"

import Home from "./pages/Home"
import Login from "./pages/Login"
import Editais from "./pages/Editais"

import Painel from "./pages/Painel"
import Perfil from "./pages/Perfil"
import Ausencias from "./pages/Ausencias"
import AnaliseAusencias from "./pages/AnaliseAusencias"
import GestaoEfetivo from "./pages/GestaoEfetivo"
import Apreensoes from "./pages/Apreensoes"
import Procurados from "./pages/Procurados"
import CentralConsulta from "./pages/CentralConsulta"
import Efetivo from "./pages/Efetivo"
import Punicoes from "./pages/Punicoes"
import Cursos from "./pages/Cursos"
import GestaoCursos from "./pages/GestaoCursos"
import GestaoEditais from "./pages/GestaoEditais"
import Corregedoria from "./pages/Corregedoria"

import RotaPolicial from "./components/RotaPolicial"


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =====================================
            ROTAS PÚBLICAS
        ===================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        {/* Editais ficam disponíveis
            para quem NÃO é policial também */}
        <Route
          path="/editais"
          element={<Editais />}
        />


        {/* =====================================
            ÁREA RESTRITA A POLICIAIS
        ===================================== */}

        <Route element={<RotaPolicial />}>

          {/* DASHBOARD */}

          <Route
            path="/painel"
            element={<Painel />}
          />


          {/* PERFIL */}

          <Route
            path="/painel/perfil"
            element={<Perfil />}
          />


          {/* AUSÊNCIAS */}

          <Route
            path="/painel/ausencias"
            element={<Ausencias />}
          />

          <Route
            path="/painel/ausencias/analise"
            element={<AnaliseAusencias />}
          />


          {/* EFETIVO */}

          <Route
            path="/painel/efetivo"
            element={<Efetivo />}
          />

          <Route
            path="/painel/admin/efetivo"
            element={<GestaoEfetivo />}
          />


          {/* CURSOS */}

          <Route
            path="/painel/cursos"
            element={<Cursos />}
          />

          <Route
            path="/painel/admin/cursos"
            element={<GestaoCursos />}
          />


          {/* EDITAIS - VISUALIZAÇÃO INTERNA */}

          <Route
            path="/painel/editais"
            element={<Editais />}
          />


          {/* GESTÃO DE EDITAIS */}

          <Route
            path="/painel/admin/editais"
            element={<GestaoEditais />}
          />


          {/* PUNIÇÕES */}

          <Route
            path="/painel/punicoes"
            element={<Punicoes />}
          />


          {/* APREENSÕES */}

          <Route
            path="/painel/apreensoes"
            element={<Apreensoes />}
          />


          {/* PROCURADOS */}

          <Route
            path="/painel/procurados"
            element={<Procurados />}
          />


          {/* CENTRAL DE CONSULTA */}

          <Route
            path="/painel/consulta"
            element={<CentralConsulta />}
          />


          {/* CORREGEDORIA */}

          <Route
            path="/painel/corregedoria"
            element={<Corregedoria />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  )
}

export default App