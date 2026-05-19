import { Download, FileText, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { StatCard } from '../components/ui/StatCard.jsx';
import { api, apiMessage } from '../lib/api.js';
import { exportRowsToPdf } from '../lib/exportPdf.js';
import { formatCurrency, formatDate } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

const emptyForm = { memberId: '', subscriptionId: '', amount: '', method: 'card', status: 'paid', paidAt: new Date().toISOString().slice(0, 10), dueDate: '', notes: '' };

export default function Payments() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', from: '', to: '', search: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const canManage = ['admin', 'coach'].includes(user?.role);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    const [payRes, statsRes, membersRes, subsRes] = await Promise.all([
      api.get(`/payments?limit=50&${params}`),
      api.get('/payments/stats/summary'),
      api.get('/members?limit=100'),
      api.get('/subscriptions?limit=100')
    ]);
    setPayments(payRes.data.data);
    setStats(statsRes.data);
    setMembers(membersRes.data.data);
    setSubscriptions(subsRes.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement des paiements', message: apiMessage(error) }));
  }, []);

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/payments', {
        ...form,
        memberId: form.memberId,
        subscriptionId: form.subscriptionId || null,
        amount: Number(form.amount),
        paidAt: form.status === 'paid' ? form.paidAt : null,
        dueDate: form.status === 'unpaid' ? form.dueDate || new Date().toISOString().slice(0, 10) : form.dueDate || null
      });
      setModalOpen(false);
      setForm(emptyForm);
      push({ title: 'Paiement enregistré' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Paiement échoué', message: apiMessage(error) });
    }
  }

  function exportPayments() {
    exportRowsToPdf(
      'GymPro Paiements',
      payments,
      [
        { label: 'Facture', value: (row) => row.invoice_number },
        { label: 'Membre', value: (row) => row.member_name },
        { label: 'Montant', value: (row) => formatCurrency(row.amount) },
        { label: 'Statut', value: (row) => row.status }
      ],
      'paiements.pdf'
    );
  }

  const columns = useMemo(
    () => [
      { key: 'invoice_number', header: 'Facture' },
      { key: 'member_name', header: 'Membre' },
      { key: 'amount', header: 'Montant', render: (row) => formatCurrency(row.amount) },
      { key: 'method', header: 'Méthode', render: (row) => row.method.replace('_', ' ') },
      { key: 'status', header: 'Statut', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
      { key: 'date', header: 'Date', render: (row) => formatDate(row.paid_at || row.due_date) },
      {
        key: 'actions',
        header: '',
        render: (row) => (
          <Button variant="secondary" size="sm" onClick={() => setInvoice(row)}>
            <FileText className="h-4 w-4" /> Facture
          </Button>
        )
      }
    ],
    []
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Revenus" value={formatCurrency(stats?.summary?.revenue)} />
        <StatCard label="Impayés" value={formatCurrency(stats?.summary?.outstanding)} />
        <StatCard label="Factures non payées" value={stats?.summary?.unpaid_count || 0} />
      </div>

      <Card>
        <CardTitle title="Graphique des revenus" subtitle="Revenus payés par mois" />
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.monthlyRevenue || []}>
              <XAxis dataKey="month" stroke="#71717a" />
              <YAxis stroke="#71717a" />
              <Tooltip contentStyle={{ background: '#111113', border: '1px solid rgba(255,255,255,.1)' }} />
              <Area type="monotone" dataKey="revenue" stroke="#ff7a1a" fill="#ff7a1a33" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardTitle
          title="Paiements"
          subtitle="Enregistrer les paiements, filtrer l'historique, inspecter les factures et exporter des rapports PDF."
          action={
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={exportPayments}><Download className="h-4 w-4" /> PDF</Button>
              {canManage && <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Enregistrer</Button>}
            </div>
          }
        />
        <div className="mb-4 grid gap-3 lg:grid-cols-5">
          <Input placeholder="Rechercher facture/membre" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">Tous les statuts</option>
            <option value="paid">Payé</option>
            <option value="unpaid">Non payé</option>
            <option value="refunded">Remboursé</option>
          </Select>
          <Input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
          <Input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
          <Button variant="secondary" onClick={load}>Filter</Button>
        </div>
        <DataTable columns={columns} data={payments} loading={loading} />
      </Card>

      <Modal open={modalOpen} title="Record Payment" onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button form="payment-form" type="submit">Save Payment</Button></div>}>
        <form id="payment-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Select label="Member" value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
            <option value="">Select member</option>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </Select>
          <Select label="Subscription" value={form.subscriptionId} onChange={(e) => setForm({ ...form, subscriptionId: e.target.value })}>
            <option value="">No subscription</option>
            {subscriptions.map((sub) => <option key={sub.id} value={sub.id}>{sub.member_name} - {sub.plan_name}</option>)}
          </Select>
          <Input label="Amount" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          <Select label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            <option value="card">Card</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank transfer</option>
            <option value="mobile_money">Mobile money</option>
          </Select>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="refunded">Refunded</option>
          </Select>
          <Input label={form.status === 'paid' ? 'Paid date' : 'Due date'} type="date" value={form.status === 'paid' ? form.paidAt : form.dueDate} onChange={(e) => setForm(form.status === 'paid' ? { ...form, paidAt: e.target.value } : { ...form, dueDate: e.target.value })} />
          <Textarea label="Notes" className="sm:col-span-2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </form>
      </Modal>

      <Modal open={!!invoice} title="Invoice" onClose={() => setInvoice(null)} footer={<div className="flex justify-end"><Button variant="secondary" onClick={() => setInvoice(null)}>Close</Button></div>}>
        {invoice && (
          <div className="space-y-4 rounded-xl bg-white p-6 text-zinc-950">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-black">GymPro Manager</p>
                <p className="text-sm text-zinc-600">Invoice {invoice.invoice_number}</p>
              </div>
              <Badge tone={invoice.status}>{invoice.status}</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <p><span className="font-semibold">Member:</span> {invoice.member_name}</p>
              <p><span className="font-semibold">Plan:</span> {invoice.plan_name || '-'}</p>
              <p><span className="font-semibold">Amount:</span> {formatCurrency(invoice.amount)}</p>
              <p><span className="font-semibold">Date:</span> {formatDate(invoice.paid_at || invoice.due_date)}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
