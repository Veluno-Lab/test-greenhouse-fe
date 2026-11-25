import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { post, refresh, SessionUser, setOnExpired, setToken } from './client';

interface Ctx { user: SessionUser | null; ready: boolean; login: (u: string, p: string) => Promise<SessionUser>; changePassword: (a: string, b: string) => Promise<void>; logout: () => Promise<void>; can: (...p: string[]) => boolean; is: (...r: string[]) => boolean }
const SessionContext = createContext<Ctx>(null!);
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null), [ready, setReady] = useState(false), qc = useQueryClient();
  useEffect(() => { setOnExpired(() => { setUser(null); qc.clear(); }); refresh().then(setUser).catch(() => undefined).finally(() => setReady(true)); }, [qc]);
  const accept = useCallback((d: { accessToken: string; user: SessionUser }) => { setToken(d.accessToken); setUser(d.user); return d.user; }, []);
  const value = useMemo<Ctx>(() => ({
    user, ready,
    login: async (username, password) => { qc.clear(); return accept(await post('/auth/login', { username, password })); },
    changePassword: async (currentPassword, newPassword) => { accept(await post('/auth/change-password', { currentPassword, newPassword })); },
    logout: async () => { await post('/auth/logout').catch(() => undefined); setToken(''); setUser(null); qc.clear(); },
    can: (...p) => !!user && p.some((x) => user.permissions.includes(x)), is: (...r) => !!user && r.some((x) => user.roles.includes(x)),
  }), [user, ready, qc, accept]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
