import { Edit, Plus, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { api, apiMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

const emptyForm = { name: '', email: '', password: '', phone: '', specialty: '', bio: '', hourlyRate: 0, status: 'active' };

export default function Coaches() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [coaches, setCoaches] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [memberIds, setMemberIds] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const isAdmin = user?.role === 'admin';

  async function load() {
    setLoading(true);
    const [coachRes, memberRes] = await Promise.all([api.get(`/coaches?limit=50&search=${encodeURIComponent(search)}`), api.get('/members?limit=100')]);
    setCoaches(coachRes.data.data);
    setMembers(memberRes.data.data);
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement des coachs', message: apiMessage(error) }));
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(coach) {
    setEditing(coach);
    setForm({
      ...emptyForm,
      name: coach.name || '',
      email: coach.email || '',
      phone: coach.phone || '',
      specialty: coach.specialty || '',
      bio: coach.bio || '',
      hourlyRate: coach.hourly_rate || 0,
      status: coach.status || 'active'
    });
    setModalOpen(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      const payload = { ...form, password: form.password || undefined };
      editing ? await api.put(`/coaches/${editing.id}`, payload) : await api.post('/coaches', payload);
      setModalOpen(false);
      push({ title: editing ? 'Coach mis à jour' : 'Coach créé' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Échec de l\'enregistrement', message: apiMessage(error) });
    }
  }

  async function remove(coach) {
    if (!window.confirm(`Désactiver ${coach.name}?`)) return;
    await api.delete(`/coaches/${coach.id}`);
    push({ title: 'Coach désactivé' });
    load();
  }

  function openAssign(coach) {
    setSelectedCoach(coach);
    setMemberIds(members.filter((member) => member.coach_id === coach.id).map((member) => member.id));
    setAssignOpen(true);
  }

  async function assignMembers() {
    await api.post(`/coaches/${selectedCoach.id}/assign-members`, { memberIds });
    push({ title: 'Membres assignés' });
    setAssignOpen(false);
    load();
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Coach',
        render: (row) => (
          <div>
            <p className="font-semibold text-white">{row.name}</p>
            <p className="text-xs text-zinc-500">{row.email}</p>
          </div>
        )
      },
      { key: 'specialty', header: 'Spécialité', render: (row) => row.specialty || '-' },
      { key: 'member_count', header: 'Membres', render: (row) => row.member_count },
      { key: 'status', header: 'Statut', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
      {
        key: 'actions',
        header: '',
        render: (row) => (
          <div className="flex justify-end gap-2">
            {isAdmin && (
              <Button variant="secondary" size="sm" onClick={() => openAssign(row)}>
                <UserPlus className="h-4 w-4" />
              </Button>
            )}
            {isAdmin && (
              <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {isAdmin && (
              <Button variant="danger" size="sm" onClick={() => remove(row)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )
      }
    ],
    [isAdmin, members]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle
          title="Coachs"
          subtitle="Gérer les entraîneurs, spécialités, tarifs et assignations de membres."
          action={isAdmin && <Button onClick={openCreate}><Plus className="h-4 w-4" /> Ajouter un coach</Button>}
        />
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_auto]">
          <Input placeholder="Rechercher coach ou spécialité" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Button variant="secondary" onClick={load}>Rechercher</Button>
        </div>
        <DataTable columns={columns} data={coaches} loading={loading} />
      </Card>

      <Modal open={modalOpen} title={editing ? 'Modifier le coach' : 'Ajouter un coach'} onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button><Button form="coach-form" type="submit">Enregistrer le coach</Button></div>}>
        <form id="coach-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Input label="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required={!editing} disabled={!!editing} />
          <Input label="Mot de passe" type="password" placeholder={editing ? 'Laisser vide' : 'Par défaut: Coach123!'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Input label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Spécialité" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
          <Input label="Tarif horaire" type="number" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
          <Select label="Statut" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
          </Select>
          <Textarea label="Bio" className="sm:col-span-2" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </form>
      </Modal>

      <Modal open={assignOpen} title={`Assigner des membres à ${selectedCoach?.name || ''}`} onClose={() => setAssignOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setAssignOpen(false)}>Annuler</Button><Button onClick={assignMembers}>Assigner</Button></div>}>
        <div className="grid gap-2 sm:grid-cols-2">
          {members.map((member) => (
            <label key={member.id} className="flex items-center gap-3 rounded-lg border border-white/10 bg-zinc-950/50 p-3 text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={memberIds.includes(member.id)}
                onChange={(event) => setMemberIds(event.target.checked ? [...memberIds, member.id] : memberIds.filter((id) => id !== member.id))}
              />
              {member.name}
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
