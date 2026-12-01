import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useI18n } from '../i18n/I18nContext';
import type { Theme } from '../types/study';

interface AuthProps {
  initialEmail?: string;
  onLogin: (
    email: string,
    password: string,
    rememberEmail: boolean,
  ) => { ok: boolean; error?: string };
  onRegister: (data: {
    name: string;
    email: string;
    password: string;
    studyGoal: string;
  }) => { ok: boolean; error?: string };
  onLoginDemo: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Auth({
  initialEmail = '',
  onLogin,
  onRegister,
  onLoginDemo,
  theme,
  onToggleTheme,
}: AuthProps) {
  const { tx, studyGoals } = useI18n();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [loginEmail, setLoginEmail] = useState(initialEmail);
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState<boolean>(true);
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regGoal, setRegGoal] = useState(studyGoals[0]);
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRegGoal((prev) => (studyGoals.includes(prev) ? prev : studyGoals[0]));
  }, [studyGoals]);

  const passwordStrength = useMemo(() => {
    if (!regPassword) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (regPassword.length >= 6) score += 1;
    if (regPassword.length >= 10) score += 1;
    if (/[A-Z]/.test(regPassword) && /[0-9]/.test(regPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(regPassword)) score += 1;

    if (score <= 1) return { score: 1, label: tx('Fraca', 'Weak'), color: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: tx('Média', 'Medium'), color: 'bg-amber-500' };
    return { score: 3, label: tx('Forte', 'Strong'), color: 'bg-emerald-500' };
  }, [regPassword, tx]);

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    setTimeout(() => {
      const res = onLogin(loginEmail, loginPassword, rememberEmail);
      setSubmitting(false);
      if (!res.ok && res.error) {
        setError(res.error);
      }
    }, 220);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (regPassword !== regConfirm) {
      setError(tx('As senhas digitadas não coincidem.', 'Passwords do not match.'));
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const res = onRegister({
        name: regName,
        email: regEmail,
        password: regPassword,
        studyGoal: regGoal,
      });
      setSubmitting(false);
      if (!res.ok && res.error) {
        setError(res.error);
      }
    }, 260);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-12">
        {/* Coluna Institucional */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-14">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-purple-600/25 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">StudyAI</span>
              <span className="ml-2 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-200">
                {tx('Assistente de Estudos', 'AI Study Assistant')}
              </span>
            </div>
          </div>

          <div className="relative z-10 my-auto py-12">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
              {tx(
                'Transforme suas anotações em aprendizado ativo com IA.',
                'Turn your class notes into active learning with AI.',
              )}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {tx(
                'Centralize matérias, gere resumos estruturados, revise flashcards espaçados (SM-2) e pratique com simulados criados a partir do seu próprio conteúdo.',
                'Organize subjects, generate structured summaries, master spaced-repetition flashcards (SM-2), and practice with interactive quizzes tailored to your notes.',
              )}
            </p>

            <div className="mt-8 space-y-4">
              {[
                {
                  icon: BookOpen,
                  title: tx('Biblioteca organizada por matérias', 'Subject-organized library'),
                  desc: tx(
                    'Importe arquivos .txt/.md, adicione tags e pesquise tudo instantaneamente.',
                    'Import .txt/.md files, tag your notes, and search everything in real time.',
                  ),
                },
                {
                  icon: Sparkles,
                  title: tx(
                    'Resumos Feynman, Flashcards SM-2 & Tutor Socrático',
                    'Feynman Summaries, SM-2 Flashcards & Socratic Tutor',
                  ),
                  desc: tx(
                    'Sínteses claras, memorização de longo prazo e chat contextual com seu material.',
                    'Crystal-clear syntheses, long-term retention, and contextual AI chat.',
                  ),
                },
                {
                  icon: BrainCircuit,
                  title: tx(
                    'Simulados interativos, Pomodoro & Kanban',
                    'Interactive Quizzes, Pomodoro & Kanban Planner',
                  ),
                  desc: tx(
                    'Feedback imediato com justificativa, timer de foco e progressão de XP.',
                    'Instant answer explanations, focus timer, and gamified XP progression.',
                  ),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {tx('100% privado no seu navegador', '100% private in your browser')}
            </span>
            <span>PT-BR · EN</span>
          </div>
        </div>

        {/* Coluna do Formulário */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 lg:invisible">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white">StudyAI</span>
            </div>

            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    {tx('Claro', 'Light')}
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-500" />
                    {tx('Escuro', 'Dark')}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mx-auto my-8 w-full max-w-md">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2.5 text-xs font-semibold transition ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tx('Entrar na Conta', 'Sign In')}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2.5 text-xs font-semibold transition ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tx('Criar Conta Grátis', 'Create Account')}
                </button>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {mode === 'login'
                    ? tx('Bem-vindo ao StudyAI!', 'Welcome to StudyAI!')
                    : tx('Crie sua conta de estudos', 'Create your study account')}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {mode === 'login'
                    ? tx(
                        'Entre com sua conta ou utilize o acesso demonstrativo instantâneo.',
                        'Sign in with your account or jump in with instant demo access.',
                      )
                    : tx(
                        'Cadastre-se gratuitamente. Sua conta já inicia com materiais de exemplo prontos.',
                        'Sign up for free. Your workspace starts pre-loaded with sample study materials.',
                      )}
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tx('E-mail', 'Email')}
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder={tx('seu@email.com', 'you@example.com')}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tx('Senha', 'Password')}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showLoginPwd ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPwd((v) => !v)}
                        aria-label={tx('Mostrar ou ocultar senha', 'Show or hide password')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showLoginPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={rememberEmail}
                        onChange={(e) => setRememberEmail(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      {tx('Lembrar meu e-mail', 'Remember my email')}
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  >
                    {submitting
                      ? tx('Autenticando...', 'Signing in...')
                      : tx('Entrar no StudyAI', 'Sign In to StudyAI')}
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                    </div>
                    <div className="relative flex justify-center text-[11px]">
                      <span className="bg-white px-2.5 text-slate-400 dark:bg-slate-900">
                        {tx('ou acesso instantâneo', 'or instant demo access')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onLoginDemo}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
                  >
                    <Zap className="h-4 w-4" />
                    {tx('Entrar com Conta Demo (1 clique)', 'Sign In with Demo Account (1-click)')}
                  </button>
                  <p className="text-center text-[11px] text-slate-400">
                    {tx('Credencial demo:', 'Demo login:')}{' '}
                    <code className="font-mono">demo@studyai.com</code> /{' '}
                    <code className="font-mono">123456</code>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tx('Nome Completo', 'Full Name')}
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={tx('Ex: Ana Beatriz Silva', 'E.g. Alex Morgan')}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tx('E-mail', 'Email')}
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder={tx('voce@exemplo.com', 'you@example.com')}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {tx('Foco Principal de Estudo', 'Primary Study Focus')}
                    </label>
                    <select
                      value={regGoal}
                      onChange={(e) => setRegGoal(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {studyGoals.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {tx('Senha (mín. 6)', 'Password (min. 6)')}
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showRegPwd ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPwd((v) => !v)}
                          aria-label={tx('Mostrar ou ocultar senha', 'Show or hide password')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          {showRegPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {tx('Confirmar Senha', 'Confirm Password')}
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showRegPwd ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={regConfirm}
                          onChange={(e) => setRegConfirm(e.target.value)}
                          placeholder="••••••"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  </div>

                  {regPassword && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">
                          {tx('Força da senha', 'Password strength')}
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {passwordStrength.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[1, 2, 3].map((step) => (
                          <div
                            key={step}
                            className={`h-1.5 rounded-full transition-colors ${
                              passwordStrength.score >= step
                                ? passwordStrength.color
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  >
                    {submitting
                      ? tx('Criando conta...', 'Creating account...')
                      : tx('Criar Minha Conta', 'Create My Account')}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          <p className="text-center text-xs text-slate-400">
            {tx(
              'StudyAI — Plataforma de Estudos Assistida por Inteligência Artificial',
              'StudyAI — AI-Powered Learning & Productivity Workspace',
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
