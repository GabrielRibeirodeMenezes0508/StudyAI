import { CheckCircle2, Flame, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import type { PomodoroController } from '../hooks/usePomodoro';
import type { StudyStore } from '../hooks/useStudyStore';
import { useI18n } from '../i18n/I18nContext';

interface PomodoroProps {
  store: StudyStore;
  pomodoro: PomodoroController;
}

export function Pomodoro({ store, pomodoro }: PomodoroProps) {
  const { tx, locale } = useI18n();
  const { state, addFocusSession } = store;

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pomodoro.progressPct / 100) * circumference;

  const handleCompleteNowDemo = () => {
    const subj = state.subjects.find((s) => s.id === pomodoro.selectedSubjectId);
    addFocusSession({
      subjectId: subj?.id ?? null,
      subjectName: subj?.name ?? tx('Estudo Livre', 'Free Study'),
      minutes: pomodoro.customFocusMinutes,
    });
    pomodoro.resetTimer();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {tx('Timer Pomodoro & Foco Profundo', 'Pomodoro Timer & Deep Focus')}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {tx(
            'Mantenha sessões cronometradas livres de distração. O cronômetro continua ativo mesmo navegando pelo app!',
            'Run distraction-free timed study blocks. The timer keeps running in the sidebar as you browse!',
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid w-full max-w-md grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {(
              [
                { id: 'focus', label: tx('Foco Profundo', 'Deep Focus') },
                { id: 'shortBreak', label: tx('Pausa Curta (5m)', 'Short Break (5m)') },
                { id: 'longBreak', label: tx('Pausa Longa (15m)', 'Long Break (15m)') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => pomodoro.switchMode(tab.id)}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  pomodoro.mode === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative my-8 flex items-center justify-center">
            <svg className="h-56 w-56 -rotate-90 transform">
              <circle
                cx="112"
                cy="112"
                r={radius}
                stroke="currentColor"
                strokeWidth="10"
                fill="transparent"
                className="text-slate-100 dark:text-slate-800"
              />
              <circle
                cx="112"
                cy="112"
                r={radius}
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`transition-all duration-500 ${
                  pomodoro.mode === 'focus' ? 'text-indigo-600' : 'text-emerald-500'
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {pomodoro.formattedTime}
              </span>
              <span className="mt-1 text-xs font-medium text-slate-400">
                {pomodoro.mode === 'focus'
                  ? tx('Sessão de Estudo', 'Study Session')
                  : tx('Descanso Regenerativo', 'Recovery Break')}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={pomodoro.toggleRunning}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              {pomodoro.running ? (
                <>
                  <Pause className="h-4 w-4" />
                  {tx('Pausar', 'Pause')}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {tx('Iniciar', 'Start')}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={pomodoro.resetTimer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              {tx('Reiniciar', 'Reset')}
            </button>
          </div>

          <div className="mt-7 grid w-full gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tx('Matéria em Foco', 'Subject in Focus')}
              </label>
              <select
                value={pomodoro.selectedSubjectId ?? ''}
                onChange={(e) => pomodoro.setSelectedSubjectId(e.target.value || null)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="">{tx('Estudo Livre', 'Free Study')}</option>
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tx('Ritmo de Foco (Minutos)', 'Focus Pace (Minutes)')}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[15, 25, 50].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => pomodoro.applyPreset(m)}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      pomodoro.customFocusMinutes === m && pomodoro.mode === 'focus'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCompleteNowDemo}
            className="mt-4 text-xs font-semibold text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
          >
            {tx(
              'Registrar ciclo concluído agora (+XP de demonstração)',
              'Log completed focus cycle now (+Demo XP)',
            )}
          </button>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Timer className="h-4 w-4 text-indigo-500" />
                {tx('Tempo Total Focado', 'Total Focus Time')}
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {store.stats.totalFocusMinutes} min
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Flame className="h-4 w-4 text-amber-500" />
                {tx('Sessões Salvas', 'Saved Sessions')}
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {state.focusSessions.length}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {tx('Histórico de Ciclos Concluídos', 'Completed Focus Cycles')}
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {state.focusSessions.slice(0, 7).map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {s.subjectName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(s.completedAt).toLocaleDateString(locale)}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    +{s.minutes} min
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
