'use client';

import * as React from 'react';
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label, Textarea } from '@bodifind/ui';
import { useAuth } from '@/components/auth-provider';
import { RoleGuard } from '@/components/role-guard';
import { apiFetch } from '@/lib/api';
import type { AuthUserDto } from '@bodifind/contracts';

function ProfileInner() {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = React.useState(user?.fullName || '');
  const [phone, setPhone] = React.useState(user?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = React.useState(user?.ownerProfile?.whatsappNumber || '');
  const [businessName, setBusinessName] = React.useState(user?.ownerProfile?.businessName || '');
  const [bio, setBio] = React.useState(user?.ownerProfile?.bio || '');
  const [saving, setSaving] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'success' | 'danger' | 'warning'; text: string } | null>(null);

  React.useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone || '');
    setWhatsappNumber(user.ownerProfile?.whatsappNumber || '');
    setBusinessName(user.ownerProfile?.businessName || '');
    setBio(user.ownerProfile?.bio || '');
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await apiFetch<AuthUserDto>('/me', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, phone, whatsappNumber, businessName, bio }),
      });
      setUser(res.data);
      setNotice({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setNotice({
        type: 'danger',
        text: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResend = async () => {
    setNotice(null);
    try {
      const res = await apiFetch<{
        alreadyVerified: boolean;
        emailDelivery: { delivered: boolean; mode: string } | null;
      }>('/auth/resend-verification', { method: 'POST' });
      if (res.data.alreadyVerified) {
        setNotice({ type: 'success', text: 'Your email is already verified.' });
      } else if (res.data.emailDelivery?.mode === 'dev_console') {
        setNotice({
          type: 'warning',
          text: 'Development mode: email provider is not configured. Check API server logs for the verification link.',
        });
      } else {
        setNotice({ type: 'success', text: 'Verification link sent to your email address.' });
      }
    } catch (err) {
      setNotice({
        type: 'danger',
        text: err instanceof Error ? err.message : 'Unable to resend verification email.',
      });
    }
  };

  return (
    <div className="container-page max-w-2xl py-10">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile Settings</h1>
      <p className="mt-1 text-sm text-slate-600">Manage your BodiFind account and contact details.</p>

      {user && !user.emailVerifiedAt ? (
        <Alert variant="warning" className="mt-5 flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>Your email address ({user.email}) is not yet verified.</span>
          <Button size="sm" variant="outline" className="bg-white" onClick={handleResend}>
            Resend verification link
          </Button>
        </Alert>
      ) : null}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>Role: {user?.role} · Status: {user?.status}</CardDescription>
        </CardHeader>
        <CardContent>
          {notice ? <Alert variant={notice.type} className="mb-4">{notice.text}</Alert> : null}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label htmlFor="pf-name">Full name</Label>
              <Input id="pf-name" className="mt-1.5" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="pf-email">Email</Label>
              <Input id="pf-email" className="mt-1.5" value={user?.email || ''} disabled />
            </div>
            <div>
              <Label htmlFor="pf-phone">Phone number</Label>
              <Input id="pf-phone" className="mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0771234567" />
            </div>

            {user?.role === 'OWNER' ? (
              <>
                <div>
                  <Label htmlFor="pf-business">Residence / Business name (optional)</Label>
                  <Input id="pf-business" className="mt-1.5" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="pf-wa">WhatsApp number</Label>
                  <Input id="pf-wa" className="mt-1.5" value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} placeholder="0771234567" />
                </div>
                <div>
                  <Label htmlFor="pf-bio">Short bio (optional)</Label>
                  <Textarea id="pf-bio" className="mt-1.5" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} />
                </div>
              </>
            ) : null}

            <Button type="submit" isLoading={saving}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RoleGuard allowedRoles={['SEEKER', 'OWNER', 'ADMIN']}>
      <ProfileInner />
    </RoleGuard>
  );
}
