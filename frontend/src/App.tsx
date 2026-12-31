import { Routes, Route } from "react-router-dom";
import Vitrina from "./pages/Vitrina";
import Acceso from "./pages/Acceso";
import Panel from "./pages/Panel";
import Pos from "./pages/Pos";
import LayoutSistema from "./components/LayoutSistema";
import RutaProtegida from "./components/RutaProtegida";
import VentasHoy from "./pages/VentasHoy";
import Caja from "./pages/Caja";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Vitrina />} />
      <Route path="/acceso" element={<Acceso />} />

      <Route element={<RutaProtegida />}>
        <Route element={<LayoutSistema />}>
          <Route path="/pos" element={<Pos />} />
          <Route path="/panel" element={<Panel />} />
          <Route path="/ventas" element={<VentasHoy />} />
          <Route path="/caja" element={<Caja />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
