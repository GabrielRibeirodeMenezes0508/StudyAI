import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LogOut,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { StudyStore } from '../hooks/useStudyStore';
import type { User } from '../types/study';

interface SettingsProps {
  user: User;
  onUpdateProfile: (patch: { name?: string; studyGoal?: string }) => void;
  onLogout: () => void;
  store: StudyStore;
}

export function Settings({ user, onUpdateProfile, onLogout, store }: SettingsProps) {
  const { tx, lang, setLang } = useI18n();
  const { state, updateSettings, exportBackup, importBackup, restoreSeed } = store;
  const { settings } = state;

  const [profileName, setProfileName] = useState(user.name);
  const [profileGoal, setProfileGoal] = useState(user.studyGoal);
  const [apiKeyDraft, setApiKeyDraft] = useState(settings.apiKey);
  const [showKey, setShowKey] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; message: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const notify = (type: 'ok' | 'err', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (profileName.trim().length < 2) {
      notify(
        'err',
        tx('O nome deve ter pelo menos 2 caracteres.', 'Name must be at least 2 characters.'),
      );
      return;
    }
    onUpdateProfile({ name: profileName, studyGoal: profileGoal });
    notify('ok', tx('Perfil atualizado com sucesso!', 'Profile updated successfully!'));
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      apiKey: apiKeyDraft.trim(),
      aiMode: apiKeyDraft.trim() ? 'gemini' : 'demo',
    });
    notify(
      'ok',
      tx(
        'Configurações de IA salvas localmente no navegador.',
        'AI settings saved locally in your browser.',
      ),
    );
  };

  const handleRemoveKey = () => {
    setApiKeyDraft('');
    updateSettings({ apiKey: '', aiMode: 'demo' });
    notify(
      'ok',
      tx('Chave removida. Modo Demo Local ativado.', 'Key removed. Local Demo Mode enabled.'),
    );
  };

  const handleExport = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('ok', tx('Backup JSON exportado com sucesso.', 'JSON backup exported successfully.'));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importBackup(String(reader.result || ''));
        notify('ok', tx('Backup importado com sucesso!', 'Backup imported successfully!'));
      } catch (err) {
        notify(
          'err',
          err instanceof Error
            ? err.message
            : tx('Arquivo JSON inválido.', 'Invalid JSON backup file.'),
        );
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {tx('Configurações', 'Settings')}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {tx(
            'Gerencie seu perfil de estudante, idioma, aparência, motor de IA e backups locais.',
            'Manage your student profile, language, appearance, AI engine, and local backups.',
          )}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback.message}
        </div>
      )}

      {/* Perfil */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-indigo-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {tx('Perfil da Conta', 'Account Profile')} ({user.email})
            </h2>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <LogOut className="h-3.5 w-3.5" />
            {tx('Encerrar Sessão', 'Sign Out')}
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Nome de Exibição', 'Display Name')}
            </label>
            <input
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Foco de Estudo', 'Study Focus')}
            </label>
            <input
              type="text"
              value={profileGoal}
              onChange={(e) => setProfileGoal(e.target.value)}
              placeholder={tx('Ex: Vestibular, Faculdade...', 'E.g. College, Coding, Exams...')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {tx('Salvar Perfil', 'Save Profile')}
            </button>
          </div>
        </form>
      </section>

      {/* Idioma / Language */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {tx('Idioma da Plataforma', 'Platform Language')}
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {tx(
            'Altera toda a interface e o idioma das respostas geradas pela IA.',
            'Switches the entire UI and the output language of AI-generated summaries, quizzes, and tutor replies.',
          )}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLang('pt-BR')}
            className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
              lang === 'pt-BR'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            🇧🇷 Português (Brasil)
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
              lang === 'en'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            🇺🇸 English (US)
          </button>
        </div>
      </section>

      {/* Aparência */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {tx('Tema da Interface', 'Interface Theme')}
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {tx(
            'Escolha o modo visual mais confortável para suas sessões de leitura.',
            'Pick the most comfortable visual theme for your reading sessions.',
          )}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'light' })}
            className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
              settings.theme === 'light'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Sun className="h-4 w-4" />
            {tx('Modo Claro', 'Light Mode')}
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition ${
              settings.theme === 'dark'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Moon className="h-4 w-4" />
            {tx('Modo Escuro', 'Dark Mode')}
          </button>
        </div>
      </section>

      {/* IA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {tx('Motor de Inteligência Artificial', 'AI Engine')}
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {tx(
            'Alterne entre o processamento local instantâneo ou conecte sua chave da API Google Gemini.',
            'Switch between instant local browser processing or connect your personal Google Gemini API key.',
          )}
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => updateSettings({ aiMode: 'demo' })}
            className={`rounded-xl border p-4 text-left transition ${
              settings.aiMode === 'demo'
                ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-500/15'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {tx('Modo Demo Local (Padrão)', 'Local Smart Demo (Default)')}
            </div>
            <div className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {tx(
                'Funciona 100% no navegador sem chave externa, extraindo conceitos e criando questões do seu texto.',
                'Runs 100% client-side with zero external keys, extracting key ideas and questions from your text.',
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ aiMode: 'gemini' })}
            className={`rounded-xl border p-4 text-left transition ${
              settings.aiMode === 'gemini'
                ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-500/15'
                : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
          >
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              {tx('Modo IA Real (Google Gemini)', 'Real AI Mode (Google Gemini)')}
            </div>
            <div className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              {tx(
                'Conecta diretamente do navegador à API Gemini (gemini-2.0-flash) usando sua chave pessoal.',
                'Connects directly from your browser to Gemini API (gemini-2.0-flash) using your API key.',
              )}
            </div>
          </button>
        </div>

        <form onSubmit={handleSaveKey} className="mt-5 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
            {tx(
              'API Key do Gemini (armazenada apenas no seu localStorage)',
              'Gemini API Key (stored strictly in your localStorage)',
            )}
          </label>
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                aria-label={tx('Mostrar ou ocultar chave', 'Show or hide key')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {tx('Salvar Chave', 'Save Key')}
            </button>
            {settings.apiKey && (
              <button
                type="button"
                onClick={handleRemoveKey}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {tx('Remover', 'Remove')}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Backup */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {tx('Backup & Dados de Estudo', 'Backup & Study Data')}
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {tx(
            'Exporte seus materiais, resumos e histórico em JSON ou restaure o conteúdo demonstrativo inicial.',
            'Export your materials, summaries, flashcards, and history as JSON, or restore sample seed data.',
          )}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4 text-indigo-500" />
            {tx('Exportar Backup (.json)', 'Export Backup (.json)')}
          </button>

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4 text-emerald-500" />
            {tx('Importar Backup (.json)', 'Import Backup (.json)')}
          </button>

          <button
            type="button"
            onClick={() => {
              restoreSeed();
              setApiKeyDraft('');
              notify(
                'ok',
                tx(
                  'Dados iniciais de exemplo restaurados com sucesso.',
                  'Sample seed data restored successfully.',
                ),
              );
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <RotateCcw className="h-4 w-4" />
            {tx('Restaurar Dados de Exemplo', 'Restore Sample Data')}
          </button>
        </div>
      </section>
    </div>
  );
}
