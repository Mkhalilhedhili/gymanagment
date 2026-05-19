import { Building2, KeyRound, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardTitle } from '../components/ui/Card.jsx';
import { Input, Select, Textarea } from '../components/ui/Input.jsx';
import { api, apiMessage } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { useToastStore } from '../store/toastStore.js';

export default function Settings() {
  const { user } = useAuthStore();
  const push = useToastStore((state) => state.push);
  const [settings, setSettings] = useState({ gymName: '', email: '', phone: '', address: '', timezone: 'Africa/Lagos', currency: 'USD', theme: 'dark' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const isAdmin = user?.role === 'admin';

  async function load() {
    const { data } = await api.get('/settings');
    setSettings({
      gymName: data.gym_name || '',
      email: data.email || '',
      phone: data.phone || '',
      address: data.address || '',
      timezone: data.timezone || 'Africa/Lagos',
      currency: data.currency || 'USD',
      theme: data.theme || 'dark'
    });
  }

  useEffect(() => {
    load().catch((error) => push({ type: 'error', title: 'Settings failed to load', message: apiMessage(error) }));
  }, []);

  async function saveSettings(event) {
    event.preventDefault();
    try {
      await api.put('/settings', settings);
      push({ title: 'Gym settings saved' });
      load();
    } catch (error) {
      push({ type: 'error', title: 'Settings failed', message: apiMessage(error) });
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    try {
      await api.put('/settings/password', password);
      setPassword({ currentPassword: '', newPassword: '' });
      push({ title: 'Password changed' });
    } catch (error) {
      push({ type: 'error', title: 'Password failed', message: apiMessage(error) });
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <CardTitle title="Gym Settings" subtitle="Public gym profile, theme preference, and business defaults." action={<Building2 className="h-5 w-5 text-ember" />} />
        <form onSubmit={saveSettings} className="grid gap-4 sm:grid-cols-2">
          <Input label="Gym name" value={settings.gymName} onChange={(e) => setSettings({ ...settings, gymName: e.target.value })} disabled={!isAdmin} />
          <Input label="Email" type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} disabled={!isAdmin} />
          <Input label="Phone" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} disabled={!isAdmin} />
          <Input label="Timezone" value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} disabled={!isAdmin} />
          <Input label="Currency" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} disabled={!isAdmin} />
          <Select label="Theme" value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value })} disabled={!isAdmin}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </Select>
          <Textarea label="Address" className="sm:col-span-2" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} disabled={!isAdmin} />
          {isAdmin && (
            <div className="sm:col-span-2">
              <Button type="submit"><Save className="h-4 w-4" /> Save Settings</Button>
            </div>
          )}
        </form>
      </Card>

      <Card>
        <CardTitle title="Password" subtitle="Update your account password." action={<KeyRound className="h-5 w-5 text-ember" />} />
        <form onSubmit={changePassword} className="space-y-4">
          <Input label="Current password" type="password" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} required />
          <Input label="New password" type="password" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} required />
          <Button type="submit">Change Password</Button>
        </form>
      </Card>
    </div>
  );
}
