import { useCallback, useEffect, useState } from 'react';
import type { Language, StoredUser, User } from '../types/study';

const USERS_KEY = 'studyai:users:v1';
const LEGACY_SESSION_KEY = 'studyai:session:v1';
const REMEMBER_EMAIL_KEY = 'studyai:remembered_email:v1';

/**
 * Gera hash determinístico com salt para não salvar senhas em texto puro no localStorage.
 */
function hashPassword(email: string, password: string): string {
  const input = `studyai-salt::${email.trim().toLowerCase()}::${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

const DEMO_USER: StoredUser = {
  id: 'demo-user',
  name: 'Estudante Demo',
  email: 'demo@studyai.com',
  studyGoal: 'Graduação & Tecnologia',
  createdAt: new Date().toISOString(),
  passwordHash: hashPassword('demo@studyai.com', '123456'),
};

function loadUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]));
      return [DEMO_USER];
    }
    const parsed = JSON.parse(raw) as StoredUser[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]));
      return [DEMO_USER];
    }
    if (!parsed.some((u) => u.email.toLowerCase() === DEMO_USER.email)) {
      const withDemo = [DEMO_USER, ...parsed];
      localStorage.setItem(USERS_KEY, JSON.stringify(withDemo));
      return withDemo;
    }
    return parsed;
  } catch {
    return [DEMO_USER];
  }
}

function saveUsers(users: StoredUser[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignora erro de quota
  }
}

function toPublicUser(u: StoredUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    studyGoal: u.studyGoal,
    createdAt: u.createdAt,
  };
}

export function useAuth(lang: Language = 'pt-BR') {
  const [users, setUsers] = useState<StoredUser[]>(() => loadUsers());
  // Sempre inicia na tela de Login/Cadastro ao abrir a aplicação
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [rememberedEmail, setRememberedEmail] = useState<string>(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_SESSION_KEY);
      sessionStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // ignora
    }
  }, []);

  const msg = useCallback(
    (pt: string, en: string) => (lang === 'en' ? en : pt),
    [lang],
  );

  const login = useCallback(
    (email: string, password: string, rememberEmail = true): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return {
          ok: false,
          error: msg('Informe seu e-mail e sua senha.', 'Please enter your email and password.'),
        };
      }

      const currentUsers = loadUsers();
      const found = currentUsers.find((u) => u.email.toLowerCase() === normalized);
      if (!found) {
        return {
          ok: false,
          error: msg(
            'Nenhuma conta encontrada com este e-mail.',
            'No account found with this email address.',
          ),
        };
      }

      const candidateHash = hashPassword(normalized, password);
      if (found.passwordHash !== candidateHash) {
        return {
          ok: false,
          error: msg(
            'Senha incorreta. Verifique e tente novamente.',
            'Incorrect password. Please check and try again.',
          ),
        };
      }

      try {
        if (rememberEmail) {
          localStorage.setItem(REMEMBER_EMAIL_KEY, normalized);
          setRememberedEmail(normalized);
        } else {
          localStorage.removeItem(REMEMBER_EMAIL_KEY);
          setRememberedEmail('');
        }
      } catch {
        // ignora
      }

      setUsers(currentUsers);
      setCurrentUser(toPublicUser(found));
      return { ok: true };
    },
    [msg],
  );

  const register = useCallback(
    (data: {
      name: string;
      email: string;
      password: string;
      studyGoal: string;
    }): { ok: boolean; error?: string } => {
      const name = data.name.trim();
      const email = data.email.trim().toLowerCase();
      const studyGoal =
        data.studyGoal.trim() || (lang === 'en' ? 'General Studies' : 'Estudos Gerais');

      if (name.length < 2) {
        return {
          ok: false,
          error: msg(
            'Informe seu nome completo (mínimo 2 caracteres).',
            'Please enter your full name (at least 2 characters).',
          ),
        };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return {
          ok: false,
          error: msg(
            'Informe um endereço de e-mail válido.',
            'Please enter a valid email address.',
          ),
        };
      }
      if (data.password.length < 6) {
        return {
          ok: false,
          error: msg(
            'A senha deve ter pelo menos 6 caracteres.',
            'Password must be at least 6 characters long.',
          ),
        };
      }

      const currentUsers = loadUsers();
      if (currentUsers.some((u) => u.email.toLowerCase() === email)) {
        return {
          ok: false,
          error: msg(
            'Este e-mail já está cadastrado. Faça login na aba Entrar.',
            'This email is already registered. Please sign in instead.',
          ),
        };
      }

      const newUser: StoredUser = {
        id: `usr-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36)}`,
        name,
        email,
        studyGoal,
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(email, data.password),
      };

      const updated = [...currentUsers, newUser];
      saveUsers(updated);
      try {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email);
        setRememberedEmail(email);
      } catch {
        // ignora
      }
      setUsers(updated);
      setCurrentUser(toPublicUser(newUser));
      return { ok: true };
    },
    [lang, msg],
  );

  const loginAsDemo = useCallback(() => {
    const currentUsers = loadUsers();
    const demo = currentUsers.find((u) => u.email === DEMO_USER.email) ?? DEMO_USER;
    setCurrentUser(toPublicUser(demo));
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch: { name?: string; studyGoal?: string }) => {
      if (!currentUser) return;
      const updated = users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              name: patch.name?.trim() ? patch.name.trim() : u.name,
              studyGoal: patch.studyGoal?.trim() ? patch.studyGoal.trim() : u.studyGoal,
            }
          : u,
      );
      saveUsers(updated);
      setUsers(updated);
      const refreshed = updated.find((u) => u.id === currentUser.id);
      if (refreshed) setCurrentUser(toPublicUser(refreshed));
    },
    [currentUser, users],
  );

  return {
    currentUser,
    rememberedEmail,
    login,
    register,
    loginAsDemo,
    logout,
    updateProfile,
  };
}
