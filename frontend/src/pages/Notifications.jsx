import { Bell, CheckCheck, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { api, apiMessage } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

const emptyForm = { title: '', message: '', type: 'system', role: '', userId: '' };

export default function Notifications() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [notifications, setNotifications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const canCreate = ['admin', 'coach'].includes(user?.role);

  async function load() {
    const { data } = await api.get('/notifications?limit=50');
    setNotifications(data.data);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Notifications failed to load', message: apiMessage(error) }));
  }, []);

  async function markRead(note) {
    await api.patch(`/notifications/${note.id}/read`);
    load();
  }

  async function remove(note) {
    await api.delete(`/notifications/${note.id}`);
    load();
  }

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/notifications', { ...form, role: form.role || null, userId: form.userId || null });
      setModalOpen(false);
      setForm(emptyForm);
      push({ title: 'Notification sent' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Notification failed', message: apiMessage(error) });
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle
          title="Notifications"
          subtitle="Subscription alerts, payment reminders, workout updates, and system messages."
          action={canCreate && <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Send</Button>}
        />
        <div className="grid gap-3">
          {notifications.map((note) => (
            <div key={note.id} className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-zinc-950/50 p-4 sm:flex-row sm:items-center">
              <div className="flex gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/10 text-ember">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-white">{note.title}</p>
                    <Badge tone={note.status}>{note.status}</Badge>
                    <Badge>{note.type}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">{note.message}</p>
                  <p className="mt-2 text-xs text-zinc-600">{formatDate(note.created_at)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {note.status === 'unread' && <Button variant="secondary" size="sm" onClick={() => markRead(note)}><CheckCheck className="h-4 w-4" /> Read</Button>}
                {user?.role === 'admin' && <Button variant="danger" size="sm" onClick={() => remove(note)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={modalOpen} title="Send Notification" onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button form="notification-form" type="submit">Send</Button></div>}>
        <form id="notification-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="system">System</option>
            <option value="subscription">Subscription</option>
            <option value="payment">Payment</option>
            <option value="workout">Workout</option>
          </Select>
          <Select label="Role audience" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="">Everyone</option>
            <option value="admin">Admins</option>
            <option value="coach">Coaches</option>
            <option value="member">Members</option>
          </Select>
          <Input label="Specific user ID" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} />
          <Textarea label="Message" className="sm:col-span-2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
        </form>
      </Modal>
    </div>
  );
}
