import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    async function loadProfile(userId) {
        const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
        setProfile(data);
    }
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                loadProfile(session.user.id).finally(() => setLoading(false));
            }
            else {
                setLoading(false);
            }
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            (async () => {
                setSession(session);
                setUser(session?.user ?? null);
                if (session?.user) {
                    await loadProfile(session.user.id);
                }
                else {
                    setProfile(null);
                }
                setLoading(false);
            })();
        });
        return () => subscription.unsubscribe();
    }, []);
    async function signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error)
            return { error: error.message };
        return { error: null };
    }
    async function signUp(email, password, profileData) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error)
            return { error: error.message };
        if (data.user) {
            const { error: profileError } = await supabase.from('profiles').insert({
                id: data.user.id,
                email,
                ...profileData,
            });
            if (profileError)
                return { error: profileError.message };
        }
        return { error: null };
    }
    async function signOut() {
        await supabase.auth.signOut();
    }
    async function refreshProfile() {
        if (user)
            await loadProfile(user.id);
    }
    return (<AuthContext.Provider value={{ user, session, profile, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>);
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
