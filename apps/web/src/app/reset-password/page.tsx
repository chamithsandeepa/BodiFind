'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@bodifind/ui';
import { apiFetch } from '@/lib/api';

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
        skipRefresh: true,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[65vh] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Set a new password</CardTitle>
          <CardDescription>Choose a strong password with at least 8 characters, a letter, and a number.</CardDescription>
        </CardHeader>
        <CardContent>
          {done ? (
            <Alert variant="success" className="mb-4">
              Your password has been updated. You can now{' '}
              <Link href="/login" className="font-semibold underline">
                sign in
              </Link>
              .
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? <Alert variant="danger">{error}</Alert> : null}
              {!token ? (
                <Alert variant="warning">Missing reset token. Open the link from your email.</Alert>
              ) : null}
              <div>
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  className="mt-1.5"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" isLoading={loading} disabled={!token}>
                Update password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={<div className="container-page py-16 text-center text-sm text-slate-500">Loading...</div>}>
      <ResetPasswordInner />
    </React.Suspense>
  );
}
