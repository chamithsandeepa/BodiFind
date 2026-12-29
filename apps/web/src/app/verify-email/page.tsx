'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Alert, Button, Card, CardContent, CardHeader, CardTitle } from '@bodifind/ui';
import { useAuth } from '@/components/auth-provider';
import { apiFetch } from '@/lib/api';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const { refreshUser } = useAuth();
  const [status, setStatus] = React.useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [message, setMessage] = React.useState('');

  React.useEffect(() => {
    if (!token) return;
    setStatus('verifying');
    apiFetch('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
      skipRefresh: true,
    })
      .then(() => {
        setStatus('success');
        setMessage('Your email address has been verified.');
        refreshUser();
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Verification link is invalid or expired.');
      });
  }, [token, refreshUser]);

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Email Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!token ? (
            <Alert variant="warning">Missing verification token.</Alert>
          ) : status === 'verifying' ? (
            <p className="text-sm text-slate-600">Verifying your email address...</p>
          ) : status === 'success' ? (
            <Alert variant="success">{message}</Alert>
          ) : (
            <Alert variant="danger">{message}</Alert>
          )}
          <Link href="/" className="block">
            <Button className="w-full">Continue to BodiFind</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="container-page py-16 text-center text-sm text-slate-500">Loading...</div>}>
      <VerifyEmailInner />
    </React.Suspense>
  );
}
