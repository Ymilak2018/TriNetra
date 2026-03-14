import { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Shield,
  Database,
  Info,
  Cpu,
  Globe,
} from 'lucide-react';
import useAuth from '@/hooks/useAuth';
import { showSuccess } from '@/utils/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function SettingsPage() {
  const { admin, updateAdminName } = useAuth();
  const [name, setName] = useState(admin?.full_name || '');
  const [isEditingName, setIsEditingName] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    // Mock fetching settings
    const timer = setTimeout(() => {
      // In a real app, this would be an API call
      // MOCK_SETTINGS from src/mocks/index.ts
      import('@/mocks').then(m => {
        setSettings((m as any).MOCK_SETTINGS);
      });
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleUpdateName = () => {
    if (!name.trim()) return;
    updateAdminName(name);
    setIsEditingName(false);
    showSuccess('Profile name updated');
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Settings</h1>
        <p className="text-slate-500">Manage your account and system configurations.</p>
      </div>

      <div className="grid gap-8">
        {/* Admin Profile */}
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <User size={20} className="text-indigo-400" />
              </div>
              <div>
                <CardTitle className="text-white">Admin Profile</CardTitle>
                <CardDescription className="text-slate-500">Your personal details and account info.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Full Name</label>
                <div className="flex gap-2">
                  <Input 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    disabled={!isEditingName}
                    className="bg-[var(--background)] border-[hsl(var(--border))] text-white"
                  />
                  {isEditingName ? (
                    <Button onClick={handleUpdateName} className="bg-indigo-600 hover:bg-indigo-700">
                      Save
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => setIsEditingName(true)} className="border-[hsl(var(--border))] hover:bg-white/5">
                      Edit
                    </Button>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email Address</label>
                <Input value={admin?.email || ''} readOnly className="bg-[var(--background)] border-[hsl(var(--border))] text-slate-500 cursor-not-allowed" />
              </div>
            </div>
            <div className="pt-4 border-t border-[hsl(var(--border))] flex items-center justify-between text-sm">
              <span className="text-slate-400 flex items-center gap-2">
                <Shield size={14} /> Password management
              </span>
              <Button variant="link" className="text-indigo-400 h-auto p-0">Change Password</Button>
            </div>
          </CardContent>
        </Card>

        {/* Gmail API Config */}
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <Mail size={20} className="text-red-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Gmail API Configuration</CardTitle>
                  <CardDescription className="text-slate-500">Credentials used for automated report emailing.</CardDescription>
                </div>
              </div>
              {settings?.gmail?.is_configured ? (
                <Badge variant="green" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Connected</Badge>
              ) : (
                <Badge variant="destructive">Disconnected</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex gap-3">
              <Info className="text-blue-400 shrink-0" size={18} />
              <p className="text-sm text-slate-400 leading-relaxed">
                Gmail API credentials are currently managed via environment variables. To update these settings, please contact your system administrator or modify the <code className="text-slate-300">.env</code> file.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 opacity-60">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Service Account Email</label>
                <Input value={settings?.gmail?.service_account || 'gmail-auto-report@project-id.iam.gserviceaccount.com'} readOnly className="bg-[var(--background)] border-[hsl(var(--border))] text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Sender Identity</label>
                <Input value={settings?.gmail?.sender_email || 'reports@attacksimulator.dev'} readOnly className="bg-[var(--background)] border-[hsl(var(--border))] text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Configuration */}
        <Card className="bg-[hsl(var(--card))] border-[hsl(var(--border))]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Cpu size={20} className="text-amber-400" />
                </div>
                <div>
                  <CardTitle className="text-white">AI Engine Configuration</CardTitle>
                  <CardDescription className="text-slate-500">Powered by OpenRouter for intelligent report recommendations.</CardDescription>
                </div>
              </div>
              <Badge variant="indigo" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6 opacity-60">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Provider</label>
                <div className="flex items-center gap-2 bg-[var(--background)] border border-[hsl(var(--border))] rounded-md h-10 px-3">
                  <Globe size={14} className="text-slate-500" />
                  <span className="text-sm text-white">OpenRouter / Anthropic</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Model</label>
                <div className="flex items-center gap-2 bg-[var(--background)] border border-[hsl(var(--border))] rounded-md h-10 px-3">
                  <Database size={14} className="text-slate-500" />
                  <span className="text-sm text-white">Claude 3.5 Sonnet</span>
                </div>
              </div>
            </div>
            <div className="space-y-2 opacity-60">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">API Gateway</label>
              <Input value="https://openrouter.ai/api/v1" readOnly className="bg-[var(--background)] border-[hsl(var(--border))] text-white" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
