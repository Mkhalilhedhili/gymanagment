import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { apiMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const push = useToastStore((state) => state.push);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: 'admin@gympro.com', password: 'password' });

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/app/dashboard');
    } catch (error) {
      push({ type: 'error', title: 'Connexion échouée', message: apiMessage(error) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Bienvenue" subtitle="Connectez-vous pour gérer les opérations de GymPro.">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <Input label="Mot de passe" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        <Button className="w-full" size="lg" loading={loading}>Connexion</Button>
      </form>
      <p className="mt-5 text-center text-sm text-zinc-400">
        Nouveau membre? <Link className="font-semibold text-ember" to="/register">Créer un compte</Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-ember p-2 text-black">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold text-white">GymPro Manager</span>
        </Link>
        <div className="glass-panel rounded-xl p-6">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
