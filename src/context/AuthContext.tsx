import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { UserRole } from '../types/trading';

type Session = { token: string; role: UserRole; userId: string } | null;
const AuthContext = createContext<{session: Session; login: (role: UserRole)=>void; logout: ()=>void}>({ session: null, login: ()=>{}, logout: ()=>{} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(() => {
    const raw = localStorage.getItem('tp_session');
    return raw ? JSON.parse(raw) : null;
  });
  const value = useMemo(() => ({
    session,
    login: (role: UserRole) => { const next = { token: crypto.randomUUID(), role, userId: 'u1' }; localStorage.setItem('tp_session', JSON.stringify(next)); setSession(next); },
    logout: () => { localStorage.removeItem('tp_session'); setSession(null); }
  }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
