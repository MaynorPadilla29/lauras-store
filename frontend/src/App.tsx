import { Routes, Route } from 'react-router-dom'
import Vitrina from './pages/Vitrina'
import Acceso from './pages/Acceso'
import Panel from './pages/Panel'
import Pos from './pages/Pos'
import LayoutSistema from './components/LayoutSistema'

function App() {
  return (
    <Routes>
  <Route path="/" element={<Vitrina />} />
  <Route path="/acceso" element={<Acceso />} />

  <Route element={<LayoutSistema />}>
    <Route path="/pos" element={<Pos />} />
    <Route path="/panel" element={<Panel />} />
  </Route>
</Routes>
  )
}

export default App