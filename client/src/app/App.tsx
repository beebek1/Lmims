import { useEffect, useState } from 'react'
import Dashboard from '../modules/dashboard/pages/Dashboard';
import Sidebar from '../shared/components/Sidebar';
import Header from '../shared/components/Header';
import { Toaster } from 'sonner';


function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <div className="flex h-dvh overflow-hidden">
      <Toaster
        position="top-right"
        richColors
        duration={3000}
      />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header dark={dark} onThemeChange={setDark} onMenuClick={() => setMenuOpen(true)} />
        {/* Only this area scrolls; sidebar and top bar stay put */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Dashboard />
        </div>
      </div>
    </div>
  )
}

export default App
