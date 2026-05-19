import { Camera, Download, Edit, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { api, apiMessage, assetUrl } from '../lib/api.js';
import { exportRowsToPdf } from '../lib/exportPdf.js';
import { formatDate } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  phone: '',
  coachId: '',
  dob: '',
  gender: '',
  emergencyContact: '',
  goal: '',
  heightCm: '',
  weightKg: '',
  status: 'active'
};

export default function Members() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [members, setMembers] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [avatarFile, setAvatarFile] = useState(null);
  const canManage = ['admin', 'coach'].includes(user?.role);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams({ page: filters.page, limit: 8 });
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    const [memberRes, coachRes] = await Promise.all([api.get(`/members?${params}`), api.get('/coaches?limit=100')]);
    setMembers(memberRes.data.data);
    setMeta(memberRes.data.meta);
    setCoaches(coachRes.data.data || []);
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement des membres', message: apiMessage(error) }));
  }, [filters.page, filters.status]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setAvatarFile(null);
    setModalOpen(true);
  }

  function openEdit(member) {
    setEditing(member);
    setForm({
      ...emptyForm,
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      coachId: member.coach_id || '',
      dob: member.dob || '',
      gender: member.gender || '',
      emergencyContact: member.emergency_contact || '',
      goal: member.goal || '',
      heightCm: member.height_cm || '',
      weightKg: member.weight_kg || '',
      status: member.status || 'active'
    });
    setAvatarFile(null);
    setModalOpen(true);
  }

  function payload() {
    return {
      ...form,
      coachId: form.coachId || null,
      dob: form.dob || null,
      gender: form.gender || null,
      heightCm: form.heightCm || null,
      weightKg: form.weightKg || null,
      emergencyContact: form.emergencyContact || null,
      goal: form.goal || null,
      password: form.password || undefined
    };
  }

  async function save(event) {
    event.preventDefault();
    try {
      const res = editing ? await api.put(`/members/${editing.id}`, payload()) : await api.post('/members', payload());
      if (avatarFile) {
        const body = new FormData();
        body.append('avatar', avatarFile);
        await api.post(`/members/${res.data.id}/avatar`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setModalOpen(false);
      push({ title: editing ? 'Membre mis à jour' : 'Membre créé' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Échec de l\'enregistrement', message: apiMessage(error) });
    }
  }

  async function remove(member) {
    if (!window.confirm(`Désactiver ${member.name}?`)) return;
    await api.delete(`/members/${member.id}`);
    push({ title: 'Membre désactivé' });
    load();
  }

  const columns = useMemo(
    () => [
      {
        key: 'member',
        header: 'Membre',
        render: (row) => (
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-zinc-800 text-sm font-bold text-ember">
              {row.avatar_url ? <img src={assetUrl(row.avatar_url)} className="h-full w-full object-cover" /> : row.name?.slice(0, 1)}
            </div>
            <div>
              <p className="font-semibold text-white">{row.name}</p>
              <p className="text-xs text-zinc-500">{row.email}</p>
            </div>
          </div>
        )
      },
      { key: 'coach', header: 'Coach', render: (row) => row.coach_name || '-' },
      { key: 'joined_at', header: 'Inscrit le', render: (row) => formatDate(row.joined_at) },
      { key: 'subscription_status', header: 'Abonnement', render: (row) => <Badge tone={row.subscription_status}>{row.subscription_status || 'aucun'}</Badge> },
      { key: 'status', header: 'Statut', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
      {
        key: 'actions',
        header: '',
        render: (row) => (
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>
              <Edit className="h-4 w-4" />
            </Button>
            {user?.role === 'admin' && (
              <Button variant="danger" size="sm" onClick={() => remove(row)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )
      }
    ],
    [user?.role]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle
          title="Membres"
          subtitle="Créer, rechercher, filtrer, paginer, télécharger des photos et exporter des enregistrements de membres."
          action={
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => exportRowsToPdf('GymPro Membres', members, [
                { label: 'Nom', value: (row) => row.name },
                { label: 'Email', value: (row) => row.email, width: 52 },
                { label: 'Coach', value: (row) => row.coach_name || '-' },
                { label: 'Statut', value: (row) => row.status }
              ], 'membres.pdf')}>
                <Download className="h-4 w-4" /> PDF
              </Button>
              {canManage && (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" /> Ajouter un membre
                </Button>
              )}
            </div>
          }
        />
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px_auto]">
          <Input placeholder="Rechercher nom, email, téléphone" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
          <Select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value, page: 1 })}>
            <option value="">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="frozen">Gelé</option>
            <option value="inactive">Inactif</option>
          </Select>
          <Button variant="secondary" onClick={() => setFilters({ ...filters, page: 1 })}>Rechercher</Button>
        </div>
        <DataTable columns={columns} data={members} loading={loading} />
        <div className="mt-4 flex items-center justify-between text-sm text-zinc-400">
          <span>{meta.total} membres</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Précédent</Button>
            <Button variant="secondary" size="sm" disabled={meta.page >= meta.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Suivant</Button>
          </div>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        title={editing ? 'Modifier le membre' : 'Ajouter un membre'}
        onClose={() => setModalOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button form="member-form" type="submit">Enregistrer le membre</Button>
          </div>
        }
      >
        <form id="member-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Input label="Nom complet" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required={!editing} disabled={!!editing} />
          <Input label="Mot de passe" type="password" placeholder={editing ? 'Laisser vide' : 'Par défaut: Member123!'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Input label="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Select label="Coach" value={form.coachId} onChange={(e) => setForm({ ...form, coachId: e.target.value })}>
            <option value="">Non assigné</option>
            {coaches.map((coach) => <option key={coach.id} value={coach.id}>{coach.name}</option>)}
          </Select>
          <Select label="Statut" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Actif</option>
            <option value="frozen">Gelé</option>
            <option value="inactive">Inactif</option>
          </Select>
          <Input label="Date de naissance" type="date" value={form.dob || ''} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <Select label="Genre" value={form.gender || ''} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="">Non spécifié</option>
            <option value="female">Femme</option>
            <option value="male">Homme</option>
            <option value="other">Autre</option>
          </Select>
          <Input label="Taille cm" type="number" value={form.heightCm || ''} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} />
          <Input label="Poids kg" type="number" value={form.weightKg || ''} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} />
          <Input label="Contact d'urgence" className="sm:col-span-2" value={form.emergencyContact || ''} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} />
          <Textarea label="Objectif" className="sm:col-span-2" value={form.goal || ''} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
          <label className="sm:col-span-2 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-white/15 bg-zinc-950/50 p-4 text-sm text-zinc-400">
            <Camera className="h-5 w-5 text-ember" />
            <span>{avatarFile?.name || 'Télécharger la photo de profil'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
