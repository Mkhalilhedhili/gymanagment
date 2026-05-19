import { CheckCircle2, Dumbbell, Eye, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { api, apiMessage } from '../lib/api.js';
import { formatDate, percent } from '../lib/format.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

const emptyForm = {
  coachId: '',
  memberId: '',
  title: '',
  description: '',
  level: 'beginner',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  exercisesText: 'Back Squat | 4 | 6 | 70% | 120 | 1\nBench Press | 4 | 8 | moderate | 90 | 1'
};

export default function WorkoutPlans() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [plans, setPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const canManage = ['admin', 'coach'].includes(user?.role);

  async function load() {
    setLoading(true);
    const [plansRes, membersRes, coachesRes] = await Promise.all([api.get('/workout-plans?limit=50'), api.get('/members?limit=100'), api.get('/coaches?limit=100')]);
    setPlans(plansRes.data.data);
    setMembers(membersRes.data.data);
    setCoaches(coachesRes.data.data || []);
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Échec du chargement des entraînements', message: apiMessage(error) }));
  }, []);

  function parseExercises(text) {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, sets, reps, weight, restSeconds, dayOrder] = line.split('|').map((value) => value?.trim());
        return { name, sets: Number(sets || 0) || null, reps, weight, restSeconds: Number(restSeconds || 0), dayOrder: Number(dayOrder || 1) };
      });
  }

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/workout-plans', {
        coachId: form.coachId || null,
        memberId: form.memberId,
        title: form.title,
        description: form.description || null,
        level: form.level,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        exercises: parseExercises(form.exercisesText)
      });
      setModalOpen(false);
      setForm(emptyForm);
      push({ title: 'Workout plan created' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Workout failed', message: apiMessage(error) });
    }
  }

  async function openDetail(row) {
    const { data } = await api.get(`/workout-plans/${row.id}`);
    setDetail(data);
  }

  async function completeExercise(exercise, completed) {
    await api.patch(`/workout-plans/exercises/${exercise.id}/complete`, { completed });
    push({ title: completed ? 'Exercise completed' : 'Exercise reopened' });
    const { data } = await api.get(`/workout-plans/${detail.id}`);
    setDetail(data);
    load();
  }

  const columns = useMemo(
    () => [
      {
        key: 'title',
        header: 'Plan',
        render: (row) => (
          <div>
            <p className="font-semibold text-white">{row.title}</p>
            <p className="text-xs text-zinc-500">{row.member_name} with {row.coach_name}</p>
          </div>
        )
      },
      { key: 'level', header: 'Level', render: (row) => <Badge>{row.level}</Badge> },
      { key: 'progress', header: 'Progress', render: (row) => `${percent(row.completed_count, row.exercise_count)}%` },
      { key: 'end_date', header: 'Ends', render: (row) => formatDate(row.end_date) },
      { key: 'status', header: 'Status', render: (row) => <Badge tone={row.status}>{row.status}</Badge> },
      { key: 'actions', header: '', render: (row) => <Button variant="secondary" size="sm" onClick={() => openDetail(row)}><Eye className="h-4 w-4" /> View</Button> }
    ],
    []
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardTitle
          title="Plans d'entraînement"
          subtitle="Les coachs créent et attribuent des plans; les membres suivent la complétion des exercices."
          action={canManage && <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Nouveau plan</Button>}
        />
        <DataTable columns={columns} data={plans} loading={loading} />
      </Card>

      <Modal open={modalOpen} title="Créer un plan d'entraînement" onClose={() => setModalOpen(false)} footer={<div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setModalOpen(false)}>Annuler</Button><Button form="workout-form" type="submit">Créer le plan</Button></div>}>
        <form id="workout-form" onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {user?.role === 'admin' && (
            <Select label="Coach" value={form.coachId} onChange={(e) => setForm({ ...form, coachId: e.target.value })}>
              <option value="">Sélectionner un coach</option>
              {coaches.map((coach) => <option key={coach.id} value={coach.id}>{coach.name}</option>)}
            </Select>
          )}
          <Select label="Membre" value={form.memberId} onChange={(e) => setForm({ ...form, memberId: e.target.value })} required>
            <option value="">Sélectionner un membre</option>
            {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </Select>
          <Input label="Titre" className={user?.role === 'admin' ? '' : 'sm:col-span-2'} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Select label="Level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
          <Input label="Start date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          <Input label="End date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          <Textarea label="Description" className="sm:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Textarea
            label="Exercises: name | sets | reps | weight | rest seconds | day"
            className="sm:col-span-2 font-mono"
            value={form.exercisesText}
            onChange={(e) => setForm({ ...form, exercisesText: e.target.value })}
          />
        </form>
      </Modal>

      <Modal open={!!detail} title={detail?.title || 'Workout Plan'} onClose={() => setDetail(null)} footer={<div className="flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>Close</Button></div>}>
        {detail && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <p className="text-xs text-zinc-500">Member</p>
                <p className="font-semibold text-white">{detail.member_name}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <p className="text-xs text-zinc-500">Coach</p>
                <p className="font-semibold text-white">{detail.coach_name}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-zinc-950/50 p-3">
                <p className="text-xs text-zinc-500">Level</p>
                <p className="font-semibold capitalize text-white">{detail.level}</p>
              </div>
            </div>
            <div className="space-y-3">
              {detail.exercises.map((exercise) => (
                <div key={exercise.id} className="flex flex-col justify-between gap-3 rounded-lg border border-white/10 bg-zinc-950/50 p-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <Dumbbell className="h-4 w-4 text-ember" />
                    <div>
                      <p className="font-semibold text-white">{exercise.name}</p>
                      <p className="text-xs text-zinc-500">{exercise.sets || '-'} sets • {exercise.reps || '-'} reps • {exercise.weight || 'bodyweight'}</p>
                    </div>
                  </div>
                  <Button variant={exercise.completed ? 'secondary' : 'primary'} size="sm" onClick={() => completeExercise(exercise, !exercise.completed)}>
                    <CheckCircle2 className="h-4 w-4" /> {exercise.completed ? 'Completed' : 'Mark Done'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
