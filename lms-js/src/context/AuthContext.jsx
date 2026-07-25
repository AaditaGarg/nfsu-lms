import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ROLES } from "@/lib/rbac";
import { DEMO_PROFILE, isPreviewMode } from "@/lib/preview";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [claims, setClaims] = useState(null);
  const [loading, setLoading] = useState(true);
  const preview = isPreviewMode();

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setClaims(null);
        setLoading(false);
        return;
      }

      setFirebaseUser(user);
      try {
        const token = await user.getIdTokenResult();
        setClaims(token.claims);
      } catch {
        setClaims(null);
      }

      // Live profile subscription with a safe fallback if the doc is missing
      // or the backend is unreachable (e.g. emulator not running).
      const fallback = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email?.split("@")[0] || "Learner",
        photoURL: user.photoURL || null,
        roles: [ROLES.LEARNER],
      };
      unsubProfile = onSnapshot(
        doc(db, "users", user.uid),
        (snap) => {
          setProfile(snap.exists() ? { uid: user.uid, ...snap.data() } : fallback);
          setLoading(false);
        },
        () => {
          setProfile(fallback);
          setLoading(false);
        },
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signInEmail = useCallback(
    (email, password) => signInWithEmailAndPassword(auth, email, password),
    [],
  );

  const signInGoogle = useCallback(
    () => signInWithPopup(auth, googleProvider),
    [],
  );

  const signUpEmail = useCallback(async (email, password, displayName) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) await updateProfile(cred.user, { displayName });
    // Create the profile document (roles default to learner; privileged roles
    // can only be granted server-side).
    await setDoc(doc(db, "users", cred.user.uid), {
      email,
      displayName: displayName || email.split("@")[0],
      roles: [ROLES.LEARNER],
      photoURL: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cred;
  }, []);

  const signOut = useCallback(() => fbSignOut(auth), []);

  // In dev preview mode, present a demo learner so protected screens render
  // with seed data without a backend. Never active in production builds.
  const effectiveProfile = profile || (preview ? DEMO_PROFILE : null);
  const effectiveUser =
    firebaseUser || (preview ? { uid: DEMO_PROFILE.uid, displayName: DEMO_PROFILE.displayName, email: DEMO_PROFILE.email } : null);

  const value = useMemo(
    () => ({
      user: effectiveUser,
      profile: effectiveProfile,
      claims,
      loading: preview ? false : loading,
      isAuthenticated: Boolean(effectiveUser),
      isPreview: preview && !firebaseUser,
      signInEmail,
      signInGoogle,
      signUpEmail,
      signOut,
    }),
    [effectiveUser, effectiveProfile, claims, loading, preview, firebaseUser, signInEmail, signInGoogle, signUpEmail, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
