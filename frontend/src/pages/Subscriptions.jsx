import { RefreshCcw, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Input, Select } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { api, apiMessage } from '../lib/api.js';
import { formatCurrency, formatDate } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

export default function Subscriptions() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ memberId: '', planId: '', startDate: new Date().toISOString().slice(0, 10), autoRenew: false });
  const canManage = ['admin', 'coach'].includes(user?.role);

  async function load() {
    setLoading(true);
    const params = status ? `?status=${status}` : '';
    const [subsRes, plansRes, membersRes] = await Promise.all([api.get(`/subscriptions${params}`), api.get('/subscriptions/plans'), api.get('/members?limit=100')]);
    setSubscriptions(subsRes.data.data);
    setPlans(plansRes.data);
    setMembers(membersRes.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement des abonnements', message: apiMessage(error) }));
  }, [status]);

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/subscriptions', {
        ...form,
        memberId: form.memberId,
        planId: form.planId,
        endDate: null
      });
      setModalOpen(false);
      push({ title: 'Abonnement créé' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Échec de l\'enregistrement', message: apiMessage(error) });
    }
  }

  async function renew(row) {
    await api.post(`/subscriptions/${row.id}/renew`);
    push({ title: 'Abonnement renouvelé' });
    load();
  }

  const columns = useMemo(
    () => [
      { key: 'member_name', header: 'Membre' },
      { key: 'plan_name', header: 'Plan' },
      { key: 'price', header: 'Prix', render: (row) => formatCurrency(row.price) },
      { key: 'start_date', header: 'Début', render: (row) => formatDate(row.start_date) },
      { key: 'end_date', header: 'Fin', render: (row) => formatDate(row.end_date) },
      { key: 'status', header: 'Statut', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
      {
        key: 'actions',
        header: '',
        render: (row) =>
          canManage && (
            <Button variant="secondary" size="sm" onClick={() => renew(row)}>
              <RefreshCcw className="h-4 w-4" /> Renouveler
            </Button>
          )
      }
    ],
    [canManage]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <div key={plan.id} className="glass-panel rounded-xl p-5">
            <ShieldCheck className="mb-4 h-5 w-5 text-ember" />
            <p className="text-lg font-bold text-white">{plan.name}</p>
            <p className="mt-1 text-2xl font-black text-ember">{formatCurrency(plan.price)}</p>
            <p className="mt-2 text-sm text-zinc-400">{plan.duration_months} mois d'accès</p>
          </div>
        ))}
      </div>

      <Card>
        <CardTitle
          title="Abonnements"
          subtitle="Plans, renouvellements, suivi de statut et expiration automatique à chaque chargement."
          action={canManage && <Button onClick={() => setModalOpen(true)}>Nouvel abonnement</Button>}
        />
        <div className="mb-4 max-w-xs">
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="expired">Expiré</option>
            <option value="cancelled">Annulé</option>
          </Select>
        </div>
        <DataTable columns={columns} data={subscriptions} loading={loading} />
      </Card>

      <Modal open={modalOpen} title="Créer un abonnement" onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button><Button form="subscription-form" type="submit">Créer</Button></div>}>
        <form id="subscription-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Select label="Membre" value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
            <option value="">Sélectionner un membre</option>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </Select>
          <Select label="Plan" value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })} required>
            <option value="">Sélectionner un plan</option>
            {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} - {formatCurrency(plan.price)}</option>)}
          </Select>
          <Input label="Date de début" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          <label className="flex items-center gap-3 pt-8 text-sm text-zinc-300">
            <input type="checkbox" checked={form.autoRenew} onChange={(e) => setForm({ ...form, autoRenew: e.target.checked })} />
            Renouvellement automatique
          </label>
        </form>
      </Modal>
    </div>
  );
}
