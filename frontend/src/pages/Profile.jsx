import { Activity, CreditCard, Dumbbell, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { Input, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { api, apiMessage, assetUrl } from '../lib/api.js';
import { formatCurrency, formatDate, percent } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

export default function Profile() {
  const { user, profile, refresh } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [member, setMember] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', goal: profile?.goal || '', heightCm: profile?.height_cm || '', weightKg: profile?.weight_kg || '' });

  async function load() {
    const [subsRes, payRes, workoutRes] = await Promise.all([api.get('/subscriptions?limit=10'), api.get('/payments?limit=10'), api.get('/workout-plans?limit=20')]);
    setSubscriptions(subsRes.data.data);
    setPayments(payRes.data.data);
    setWorkouts(workoutRes.data.data);
    if (user?.role === 'member' && profile?.id) {
      const { data } = await api.get(`/members/${profile.id}`);
      setMember(data);
    }
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement du profil', message: apiMessage(error) }));
  }, [profile?.id]);

  async function save(event) {
    event.preventDefault();
    try {
      if (user.role === 'member' && profile?.id) {
        await api.put(`/members/${profile.id}`, { ...form, heightCm: form.heightCm || null, weightKg: form.weightKg || null });
      } else {
        await api.put('/auth/me', { name: form.name, phone: form.phone });
      }
      await refresh();
      setModalOpen(false);
      push({ title: 'Profil mis à jour' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Échec de la mise à jour', message: apiMessage(error) });
    }
  }

  const completed = workouts.reduce((sum, plan) => sum + Number(plan.completed_count || 0), 0);
  const total = workouts.reduce((sum, plan) => sum + Number(plan.exercise_count || 0), 0);

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl bg-zinc-800 text-3xl font-black text-ember">
              {user?.avatar_url ? <img src={assetUrl(user.avatar_url)} className="h-full w-full object-cover" /> : user?.name?.slice(0, 1)}
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">{user?.name}</h1>
              <p className="text-zinc-400">{user?.email}</p>
              <Badge tone="active" className="mt-2">{user?.role}</Badge>
            </div>
          </div>
          <Button onClick={() => setModalOpen(true)}>Modifier le profil</Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={User} label="Coach" value={member?.coach_name || 'Non assigné'} />
        <StatCard icon={Activity} label="Progression de l'entraînement" value={`${percent(completed, total)}%`} />
        <StatCard icon={CreditCard} label="Dernier paiement" value={payments[0] ? formatCurrency(payments[0].amount) : '-'} />
        <StatCard icon={Dumbbell} label="Plans actifs" value={workouts.length} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle title="Abonnement" subtitle="Plans d'adhésion actuels et récents" />
          <div className="space-y-3">
            {subscriptions.map((sub) => (
              <div key={sub.id} className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-white">{sub.plan_name}</p>
                  <Badge tone={sub.status}>{sub.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-zinc-500">{formatDate(sub.start_date)} au {formatDate(sub.end_date)}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle title="Progression" subtitle="Completion d'entraînement par plan assigné" />
          <div className="space-y-3">
            {workouts.map((plan) => (
              <div key={plan.id} className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-white">{plan.title}</p>
                  <span className="text-sm text-ember">{percent(plan.completed_count, plan.exercise_count)}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-zinc-800">
                  <div className="h-2 rounded-full bg-ember" style={{ width: `${percent(plan.completed_count, plan.exercise_count)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={modalOpen} title="Modifier le profil" onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button><Button form="profile-form" type="submit">Enregistrer</Button></div>}>
        <form id="profile-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Input label="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Téléphone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          {user?.role === 'member' && (
            <>
              <Input label="Taille cm" type="number" value={form.heightCm || ''} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
              <Input label="Poids kg" type="number" value={form.weightKg || ''} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
              <Textarea label="Objectif" className="sm:col-span-2" value={form.goal || ''} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}
