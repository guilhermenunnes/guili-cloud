import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ServerStatusProvider } from './services/useServerStatus'
import { Home } from './pages/Home'
import { Catalog } from './pages/Catalog'
import { GameDetail } from './pages/GameDetail'
import { Rooms } from './pages/Rooms'
import { Room } from './pages/Room'
import { Admin } from './pages/Admin'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <ServerStatusProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="jogos" element={<Catalog />} />
            <Route path="jogos/:slug" element={<GameDetail />} />
            <Route path="salas" element={<Rooms />} />
            <Route path="sala/:code" element={<Room />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ServerStatusProvider>
  )
}
