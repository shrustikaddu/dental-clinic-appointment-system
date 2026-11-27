import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { CLINIC_INFO } from '../../config/clinic';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import {
  getCurrentSession,
  signOutAdmin,
  verifyClinicAdminAuthorization,
} from '../../services/adminRepository';
import type { AdminUserSession } from '../../types/clinic';
import { AdminDashboard } from './AdminDashboard';
import { AdminLogin } from './AdminLogin';

interface AdminPortalProps {
  onBackToSite: () => void;
}

type AuthState =
  | { status: 'loading' }
  | { status: 'unauthenticated' }
  | { status: 'unauthorized'; email: string; setupRequired?: string }
  | { status: 'authorized'; admin: AdminUserSession };

export function AdminPortal({ onBackToSite }: AdminPortalProps) {
  const [authState, setAuthState] = useState<AuthState>({ status: 'loading' });

  const evaluateSession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthState({ status: 'unauthenticated' });
      return;
    }

    setAuthState({ status: 'loading' });
    const session = await getCurrentSession();

    if (!session?.user) {
      setAuthState({ status: 'unauthenticated' });
      return;
    }

    const result = await verifyClinicAdminAuthorization(session.user);
    if (result.authorized && result.admin) {
      setAuthState({ status: 'authorized', admin: result.admin });
    } else {
      setAuthState({
        status: 'unauthorized',
        email: session.user.email || 'Signed-in user',
        setupRequired: result.setupRequired,
      });
    }
  }, []);

  useEffect(() => {
    document.title = `Clinic Admin | ${CLINIC_INFO.fullName}`;
    evaluateSession();

    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setAuthState({ status: 'unauthenticated' });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [evaluateSession]);

  if (authState.status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-7 h-7 animate-spin text-teal-700 mb-3" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-700">
          Verifying administrator session...
        </p>
      </div>
    );
  }

  if (authState.status === 'unauthenticated') {
    return (
      <AdminLogin
        onBackToSite={onBackToSite}
        onLoginSuccess={evaluateSession}
      />
    );
  }

  if (authState.status === 'unauthorized') {
    const sqlSnippet = `insert into public.clinic_admins (email, role) values ('${authState.email}', 'admin') on conflict (email) do nothing;`;

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-red-600" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                Administrator Authorization Required
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Signed in as <span className="font-medium text-slate-900">{authState.email}</span>, but this account is not authorized in <code className="font-mono text-xs">public.clinic_admins</code>.
              </p>
            </div>
          </div>

          {authState.setupRequired ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 leading-relaxed">
              {authState.setupRequired}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-2">
              <p className="font-medium text-slate-900">
                To grant clinic administrator access in Supabase SQL Editor:
              </p>
              <pre className="bg-white border border-slate-200 rounded p-2.5 overflow-x-auto font-mono text-[11px] text-slate-800">
                {sqlSnippet}
              </pre>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={evaluateSession}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              Re-check Authorization
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOutAdmin();
                setAuthState({ status: 'unauthenticated' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      adminUser={authState.admin}
      onBackToSite={onBackToSite}
      onSignedOut={() => setAuthState({ status: 'unauthenticated' })}
    />
  );
}
