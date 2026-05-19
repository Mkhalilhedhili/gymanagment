import { Activity, CreditCard, ShieldCheck, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { api } from '../lib/api.js';
import { formatCurrency, formatDate } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';

const pieColors = ['#ff7a1a', '#ef4444', '#71717a'];

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [members, setMembers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/payments/stats/summary'),
      api.get('/members?limit=5'),
      api.get('/subscriptions?limit=5'),
      api.get('/notifications?limit=5')
    ]).then(([statsRes, membersRes, subsRes, notesRes]) => {
      setStats(statsRes.data);
      setMembers(membersRes.data.data);
      setSubscriptions(subsRes.data.data);
      setNotifications(notesRes.data.data);
    });
  }, []);

  const membershipData = stats?.memberships?.map((item) => ({ name: item.status, value: Number(item.count) })) || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase text-ember">Centre de commande GymPro</p>
        <h1 className="mt-2 text-3xl font-black text-white">Bon entraînement, {user?.name?.split(' ')[0]}</h1>
        <p className="mt-2 text-zinc-400">Opérations adaptées au rôle, revenus, abonnements et entraînements en un coup d'œil.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CreditCard} label="Revenus" value={formatCurrency(stats?.summary?.revenue)} hint="Total des paiements effectués" />
        <StatCard icon={Activity} label="Impayés" value={formatCurrency(stats?.summary?.outstanding)} hint="Factures ouvertes non payées" />
        <StatCard icon={Users} label="Membres visibles" value={members.length} hint="Basé sur votre portée de rôle" />
        <StatCard icon={ShieldCheck} label="Abonnements" value={subscriptions.length} hint="Derniers enregistrements d'adhésion" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.9fr]">
        <Card>
          <CardTitle title="Tendance des revenus" subtitle="Revenus des paiements effectués au cours des derniers mois" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.monthlyRevenue || []}>
                <defs>
                  <linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#ff7a1a" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#ff7a1a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#71717a" />
                <YAxis stroke="#71717a" />
                <Tooltip contentStyle={{ background: '#111113', border: '1px solid rgba(255,255,255,.1)' }} />
                <Area type="monotone" dataKey="revenue" stroke="#ff7a1a" fill="url(#revenue)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardTitle title="Mélange d'adhésions" subtitle="Abonnements actifs, expirés et annulés" />
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={membershipData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={98} paddingAngle={4}>
                  {membershipData.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#111113', border: '1px solid rgba(255,255,255,.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardTitle title="Derniers membres" subtitle="Membres récemment ajoutés ou visibles" />
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <div>
                  <p className="font-semibold text-white">{member.name}</p>
                  <p className="text-sm text-zinc-500">{member.email}</p>
                </div>
                <Badge tone={member.subscription_status || member.status}>{member.subscription_status || member.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardTitle title="Notifications" subtitle="Rappels et alertes opérationnelles" />
          <div className="space-y-3">
            {notifications.map((note) => (
              <div key={note.id} className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-white">{note.title}</p>
                  <Badge tone={note.status}>{note.status}</Badge>
                </div>
                <p className="mt-1 text-sm text-zinc-400">{note.message}</p>
                <p className="mt-2 text-xs text-zinc-600">{formatDate(note.created_at)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
