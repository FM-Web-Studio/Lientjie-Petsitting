import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/app.js';
import { isListedAdmin } from '../firebase/auth.js';

const AuthContext = createContext(null);

// Remembers that this tab last had an admin signed in, so /admin can show a loading
// skeleton instead of a 404 flash while sign-in is restored. Sign-in itself lasts
// only for the browser session (firebase/auth.js), so the hint does too.
const ADMIN_HINT_KEY = 'petsitting.adminSession';
const readHint = () => { try { return sessionStorage.getItem(ADMIN_HINT_KEY) === '1'; } catch { return false; } };
const writeHint = (on) => {
  try { if (on) sessionStorage.setItem(ADMIN_HINT_KEY, '1'); else sessionStorage.removeItem(ADMIN_HINT_KEY); } catch { /* storage blocked */ }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminHint] = useState(readHint);

  // Same test as isAdmin() in firestore.rules: a verified email listed in settings/admins.
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      const admin = u?.email && u.emailVerified ? await isListedAdmin(u.email) : false;
      writeHint(admin);
      setUser(u);
      setIsAdmin(admin);
      setLoading(false);
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, adminHint }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
