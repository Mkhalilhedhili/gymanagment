import { LogOut, Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { useUiStore } from '../../store/uiStore.js';
import { Button } from '../ui/Button.jsx';

export function Topbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useUiStore();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/85 backdrop-blur">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
        <Button variant="ghost" size="sm" className="lg:hidden" onClick={toggleSidebar}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="hidden min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900/70 px-3 py-2 text-zinc-500 md:flex">
          <Search className="h-4 w-4" />
          <span className="text-sm">Rechercher membres, factures, entraînements de chaque page</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-white">{user?.name}</p>
            <p className="text-xs capitalize text-zinc-500">{user?.role}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
