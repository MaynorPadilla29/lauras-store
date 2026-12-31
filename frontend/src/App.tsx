import { Routes, Route } from "react-router-dom";
import Vitrina from "./pages/Vitrina";
import Acceso from "./pages/Acceso";
import Panel from "./pages/Panel";
import Pos from "./pages/Pos";
import VentasHoy from "./pages/VentasHoy";
import Caja from "./pages/Caja";
import Usuarios from "./pages/Usuarios";
import MiCuenta from "./pages/MiCuenta";
import Fardos from "./pages/Fardos";
import Gastos from "./pages/Gastos";
import LayoutSistema from "./components/LayoutSistema";
import RutaProtegida from "./components/RutaProtegida";
import ReporteCajas from "./pages/ReporteCajas";
import ReporteVentasMes from "./pages/ReporteVentasMes";
import ReporteResumenVentas from "./pages/ReporteResumenVentas";
import ReporteGastosCategoria from "./pages/ReporteGastosCategoria";
import ReporteAnulaciones from "./pages/ReporteAnulaciones";
import { ROLES_ADMIN, ROLES_CAJA, ROLES_PUBLICADOR } from "./data/roles";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Vitrina />} />
      <Route path="/acceso" element={<Acceso />} />

      <Route element={<RutaProtegida />}>
        <Route element={<LayoutSistema />}>
          <Route path="/cuenta" element={<MiCuenta />} />

          <Route element={<RutaProtegida roles={ROLES_CAJA} />}>
            <Route path="/pos" element={<Pos />} />
            <Route path="/ventas" element={<VentasHoy />} />
            <Route path="/caja" element={<Caja />} />
          </Route>

          <Route element={<RutaProtegida roles={ROLES_PUBLICADOR} />}>
            <Route path="/panel" element={<Panel />} />
          </Route>

          <Route element={<RutaProtegida roles={ROLES_ADMIN} />}>
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/gastos" element={<Gastos />} />
            <Route path="/fardos" element={<Fardos />} />
            <Route path="/reportes/cajas" element={<ReporteCajas />} />
            <Route path="/reportes/ventas" element={<ReporteVentasMes />} />
            <Route path="/reportes/resumen" element={<ReporteResumenVentas />} />
            <Route path="/reportes/gastos" element={<ReporteGastosCategoria />} />
            <Route path="/reportes/anulaciones" element={<ReporteAnulaciones />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;