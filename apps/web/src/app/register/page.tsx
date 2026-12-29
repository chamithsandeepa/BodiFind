'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type AuthUserDto, type RegisterInput } from '@bodifind/contracts';
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@bodifind/ui';
import { useAuth } from '@/components/auth-provider';
import { apiFetch } from '@/lib/api';

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const defaultRole = searchParams.get('role') === 'OWNER' ? 'OWNER' : 'SEEKER';
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [devNotice, setDevNotice] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: defaultRole },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    setDevNotice(null);
    try {
      const res = await apiFetch<{
        user: AuthUserDto;
        emailVerificationSent: boolean;
        emailDeliveryMode: string;
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
        skipRefresh: true,
      });
      setUser(res.data.user);
      if (res.data.emailDeliveryMode === 'dev_console') {
        setDevNotice(
          'Account created! Email provider is not configured in development, so no verification email was delivered. Check the API server logs for your verification link.',
        );
        return;
      }
      router.push(res.data.user.role === 'OWNER' ? '/owner' : '/search');
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account.');
    }
  };

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create your BodiFind account</CardTitle>
          <CardDescription>
            Save accommodation or list boarding rooms, hostels, and annexes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {serverError ? (
            <Alert variant="danger" className="mb-4">
              {serverError}
            </Alert>
          ) : null}
          {devNotice ? (
            <Alert variant="warning" className="mb-4 space-y-2">
              <p>{devNotice}</p>
              <Link href={selectedRole === 'OWNER' ? '/owner' : '/search'} className="block font-semibold underline">
                Continue to {selectedRole === 'OWNER' ? 'Owner Dashboard' : 'Search'}
              </Link>
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <Label>I want to</Label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {[
                  { value: 'SEEKER', title: 'Find a place', sub: 'Student / Tenant' },
                  { value: 'OWNER', title: 'List a property', sub: 'Owner / Landlord' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                      selectedRole === opt.value
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt.value}
                      className="sr-only"
                      {...register('role')}
                    />
                    <span className="block text-sm font-semibold">{opt.title}</span>
                    <span className="block text-xs text-slate-500">{opt.sub}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" className="mt-1.5" placeholder="Kasun Perera" {...register('fullName')} />
              {errors.fullName ? (
                <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                className="mt-1.5"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="phone">Phone / WhatsApp (optional)</Label>
              <Input id="phone" className="mt-1.5" placeholder="0771234567" {...register('phone')} />
              {errors.phone ? (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                className="mt-1.5"
                placeholder="Minimum 8 chars with letter & number"
                {...register('password')}
              />
              {errors.password ? (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <React.Suspense fallback={<div className="container-page py-16 text-center text-sm text-slate-500">Loading...</div>}>
      <RegisterFormInner />
    </React.Suspense>
  );
}
