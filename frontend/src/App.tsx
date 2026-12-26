import { Routes, Route } from 'react-router-dom'
import Vitrina from './pages/Vitrina'
import Acceso from './pages/Acceso'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Vitrina />} />
      <Route path="/acceso" element={<Acceso />} />
    </Routes>
  )
}

export default App