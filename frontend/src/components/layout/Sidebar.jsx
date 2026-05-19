import { NavLink } from 'react-router-dom';
import { Bell, CreditCard, Dumbbell, Home, Settings, Shield, UserCog, Users, X, Zap } from 'lucide-react';
import { useAuthStore } from '../../store/authStore.js';
import { useUiStore } from '../../store/uiStore.js';
import { cx } from '../../lib/format.js';
import { Button } from '../ui/Button.jsx';

const navItems = [
  { label: 'Tableau de bord', to: '/app/dashboard', icon: Home },
  { label: 'Membres', to: '/app/members', icon: Users, roles: ['admin', 'coach', 'member'] },
  { label: 'Coachs', to: '/app/coaches', icon: UserCog, roles: ['admin', 'coach'] },
  { label: 'Abonnements', to: '/app/subscriptions', icon: Shield },
  { label: 'Paiements', to: '/app/payments', icon: CreditCard },
  { label: 'Entraînements', to: '/app/workouts', icon: Dumbbell },
  { label: 'Profil', to: '/app/profile', icon: Zap },
  { label: 'Notifications', to: '/app/notifications', icon: Bell },
  { label: 'Paramètres', to: '/app/settings', icon: Settings }
];

export function Sidebar() {
  const { user } = useAuthStore();
  const { sidebarOpen, closeSidebar } = useUiStore();
  const items = navItems.filter((item) => !item.roles || item.roles.includes(user?.role));

  return (
    <>
      <div className={cx('fixed inset-0 z-30 bg-black/60 lg:hidden', sidebarOpen ? 'block' : 'hidden')} onClick={closeSidebar} />
      <aside
        className={cx(
          'fixed left-0 top-0 z-40 flex h-screen w-72 flex-col border-r border-white/10 bg-zinc-950 transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-ember p-2 text-black">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white">GymPro</p>
              <p className="text-xs text-zinc-500">Manager</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="lg:hidden" onClick={closeSidebar}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  cx(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                    isActive ? 'bg-orange-500/15 text-ember' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="text-xs uppercase text-zinc-500">Connecté en tant que</p>
          <p className="mt-1 truncate text-sm font-semibold text-white">{user?.name}</p>
          <p className="capitalize text-xs text-ember">{user?.role}</p>
        </div>
      </aside>
    </>
  );
}
