import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { apiMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';
import { AuthShell } from './Login.jsx';

export default function Register() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
  const push = useToastStore((state) => state.push);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate('/app/profile');
    } catch (error) {
      push({ type: 'error', title: 'Inscription échouée', message: apiMessage(error) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Créer un compte membre" subtitle="Les membres peuvent suivre les entraînements, les paiements et le statut d'abonnement.">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Nom complet" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <Input label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <Input label="Téléphone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
        <Input label="Mot de passe" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        <Button className="w-full" size="lg" loading={loading}>S'inscrire</Button>
      </form>
      <p className="mt-5 text-center text-sm text-zinc-400">
        Vous avez déjà accès? <Link className="font-semibold text-ember" to="/login">Connexion</Link>
      </p>
    </AuthShell>
  );
}
