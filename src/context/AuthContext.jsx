import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { IS_LIVE } from '../lib/config';
import { db, save, uid, demoProfile } from '../lib/demoStore';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (u) => {
    if (!u) return setProfile(null);
    if (!IS_LIVE) return setProfile(demoProfile(u));
    const { data } = await supabase.from('profiles').select('*').eq('id', u.id).maybeSingle();
    setProfile(data ?? { id: u.id, is_admin: false });
  }, []);

  useEffect(() => {
    let alive = true;

    if (!IS_LIVE) {
      const session = db().session;
      setUser(session);
      setProfile(demoProfile(session));
      setLoading(false);
      return () => { alive = false; };
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      const u = data.session?.user ?? null;
      setUser(u);
      await loadProfile(u);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!alive) return;
      const u = session?.user ?? null;
      setUser(u);
      await loadProfile(u);
    });

    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const register = useCallback(async ({ email, password, full_name, phone }) => {
    if (!IS_LIVE) {
      const d = db();
      if (d.users.some((u) => u.email === email.toLowerCase()))
        throw new Error('An account with that email already exists.');
      const u = { id: uid(), email: email.toLowerCase(), full_name, phone, address: '', city: '' };
      d.users.push(u);
      d.session = u;
      save();
      setUser(u);
      setProfile(demoProfile(u));
      return { needsConfirmation: false };
    }
    const { data, error } = await supabase.auth.signUp({
      email, password, options: { data: { full_name, phone } },
    });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    if (!IS_LIVE) {
      const d = db();
      const u = d.users.find((x) => x.email === email.toLowerCase());
      if (!u) throw new Error('No demo account with that email. Register first.');
      d.session = u;
      save();
      setUser(u);
      setProfile(demoProfile(u));
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const logout = useCallback(async () => {
    if (!IS_LIVE) {
      const d = db();
      d.session = null;
      save();
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    if (!user) throw new Error('You are not signed in.');
    if (!IS_LIVE) {
      const d = db();
      const u = d.users.find((x) => x.id === user.id);
      Object.assign(u, patch);
      d.session = u;
      save();
      setProfile(demoProfile(u));
      return u;
    }
    const { data, error } = await supabase.from('profiles')
      .update(patch).eq('id', user.id).select().single();
    if (error) throw error;
    setProfile(data);
    return data;
  }, [user]);

  const value = useMemo(() => ({
    user, profile, loading,
    isAdmin: !!profile?.is_admin,
    register, login, logout, updateProfile,
  }), [user, profile, loading, register, login, logout, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
