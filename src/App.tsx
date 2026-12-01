import { useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Sidebar } from './components/Sidebar';
import { useAuth } from './hooks/useAuth';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePomodoro } from './hooks/usePomodoro';
import { useStudyStore } from './hooks/useStudyStore';
import { useI18n } from './i18n/I18nContext';
import { AiTutor } from './pages/AiTutor';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Exercises } from './pages/Exercises';
import { Flashcards } from './pages/Flashcards';
import { Materials } from './pages/Materials';
import { Planner } from './pages/Planner';
import { Pomodoro } from './pages/Pomodoro';
import { Settings } from './pages/Settings';
import { Summaries } from './pages/Summaries';
import type { Theme, User, View } from './types/study';

interface WorkspaceProps {
  user: User;
  onLogout: () => void;
  onUpdateProfile: (patch: { name?: string; studyGoal?: string }) => void;
}

function AuthenticatedWorkspace({ user, onLogout, onUpdateProfile }: WorkspaceProps) {
  const { lang, tx } = useI18n();
  const store = useStudyStore(user.id, lang);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [preselectedMaterialId, setPreselectedMaterialId] = useState<string | undefined>(undefined);
  const [openMaterialModal, setOpenMaterialModal] = useState(false);

  const pomodoro = usePomodoro((minutes, subjectId) => {
    const subj = store.state.subjects.find((s) => s.id === subjectId);
    store.addFocusSession({
      subjectId,
      subjectName: subj?.name ?? tx('Estudo Livre', 'Free Study'),
      minutes,
    });
  });

  const { theme, aiMode } = store.state.settings;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Global shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleNavigate = (view: View, materialId?: string) => {
    setPreselectedMaterialId(materialId);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickNewMaterial = () => {
    setOpenMaterialModal(true);
    setCurrentView('materials');
  };

  const toggleTheme = () => {
    store.updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        user={user}
        onLogout={onLogout}
        currentView={currentView}
        onNavigate={(view) => handleNavigate(view)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        theme={theme}
        onToggleTheme={toggleTheme}
        aiMode={aiMode}
        counts={{
          materials: store.state.materials.length,
          summaries: store.state.summaries.length,
          dueFlashcards: store.stats.dueFlashcardsCount,
          pendingTasks: store.state.tasks.filter((t) => t.status !== 'done').length,
        }}
        gamification={{
          level: store.stats.level,
          levelTitle: store.stats.levelTitle,
          totalXp: store.stats.totalXp,
          levelProgressPct: store.stats.levelProgressPct,
        }}
        pomodoroStatus={{
          running: pomodoro.running,
          formattedTime: pomodoro.formattedTime,
          onPause: pomodoro.toggleRunning,
        }}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        materials={store.state.materials}
        onNavigate={handleNavigate}
        onQuickNewMaterial={handleQuickNewMaterial}
        onToggleTheme={toggleTheme}
        onTogglePomodoro={pomodoro.toggleRunning}
        pomodoroRunning={pomodoro.running}
      />

      <main className="md:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {currentView === 'dashboard' && (
            <Dashboard
              user={user}
              store={store}
              onNavigate={handleNavigate}
              onQuickNewMaterial={handleQuickNewMaterial}
            />
          )}
          {currentView === 'materials' && (
            <Materials
              store={store}
              onNavigate={handleNavigate}
              editorOpenExternal={openMaterialModal}
              onConsumeExternalOpen={() => setOpenMaterialModal(false)}
            />
          )}
          {currentView === 'summaries' && (
            <Summaries store={store} preselectedMaterialId={preselectedMaterialId} />
          )}
          {currentView === 'exercises' && (
            <Exercises store={store} preselectedMaterialId={preselectedMaterialId} />
          )}
          {currentView === 'flashcards' && <Flashcards store={store} />}
          {currentView === 'tutor' && (
            <AiTutor store={store} preselectedMaterialId={preselectedMaterialId} />
          )}
          {currentView === 'pomodoro' && <Pomodoro store={store} pomodoro={pomodoro} />}
          {currentView === 'planner' && <Planner store={store} />}
          {currentView === 'settings' && (
            <Settings
              user={user}
              onUpdateProfile={onUpdateProfile}
              onLogout={onLogout}
              store={store}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export function App() {
  const { lang } = useI18n();
  const {
    currentUser,
    rememberedEmail,
    login,
    register,
    loginAsDemo,
    logout,
    updateProfile,
  } = useAuth(lang);
  const [guestTheme, setGuestTheme] = useLocalStorage<Theme>('studyai:guest-theme', 'light');

  useEffect(() => {
    if (currentUser) return;
    const root = document.documentElement;
    if (guestTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [currentUser, guestTheme]);

  if (!currentUser) {
    return (
      <Auth
        initialEmail={rememberedEmail}
        onLogin={login}
        onRegister={register}
        onLoginDemo={loginAsDemo}
        theme={guestTheme}
        onToggleTheme={() => setGuestTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  return (
    <AuthenticatedWorkspace
      key={currentUser.id}
      user={currentUser}
      onLogout={logout}
      onUpdateProfile={updateProfile}
    />
  );
}

export default App;
