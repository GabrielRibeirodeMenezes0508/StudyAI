import { useEffect, useMemo, useState } from 'react';
import { BrainCircuit, History, Loader2, Sparkles } from 'lucide-react';
import { QuizRunner } from '../components/QuizRunner';
import { useI18n } from '../i18n/I18nContext';
import { generateQuestions } from '../services/aiService';
import type { StudyStore } from '../hooks/useStudyStore';
import type { Difficulty, QuizQuestion } from '../types/study';

interface ExercisesProps {
  store: StudyStore;
  preselectedMaterialId?: string;
}

export function Exercises({ store, preselectedMaterialId }: ExercisesProps) {
  const { tx, lang, locale, difficultyLabel } = useI18n();
  const { state, addAttempt } = store;

  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    preselectedMaterialId || state.materials[0]?.id || 'all-subject',
  );
  const [count, setCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('medio');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [activeTitle, setActiveTitle] = useState('');

  useEffect(() => {
    if (preselectedMaterialId) {
      setSubjectFilter('all');
      setSelectedMaterialId(preselectedMaterialId);
      setQuestions(null);
    }
  }, [preselectedMaterialId]);

  const availableMaterials = useMemo(() => {
    if (subjectFilter === 'all') return state.materials;
    return state.materials.filter((m) => m.subjectId === subjectFilter);
  }, [state.materials, subjectFilter]);

  useEffect(() => {
    if (
      selectedMaterialId !== 'all-subject' &&
      !availableMaterials.some((m) => m.id === selectedMaterialId)
    ) {
      setSelectedMaterialId(availableMaterials[0]?.id || 'all-subject');
    }
  }, [availableMaterials, selectedMaterialId]);

  const handleStartQuiz = async () => {
    setError('');
    let targetText = '';
    let targetTitle = '';

    if (selectedMaterialId === 'all-subject') {
      if (availableMaterials.length === 0) {
        setError(
          tx('Nenhum material disponível nesta matéria.', 'No materials available in this subject.'),
        );
        return;
      }
      targetText = availableMaterials.map((m) => m.content).join('\n\n');
      const subj = state.subjects.find((s) => s.id === subjectFilter);
      targetTitle = subj
        ? `${tx('Caderno', 'Notebook')}: ${subj.name}`
        : tx('Revisão Geral da Biblioteca', 'Full Library Review');
    } else {
      const mat = state.materials.find((m) => m.id === selectedMaterialId);
      if (!mat) {
        setError(tx('Selecione um material válido.', 'Please select a valid material.'));
        return;
      }
      targetText = mat.content;
      targetTitle = mat.title;
    }

    setLoading(true);
    try {
      const generated = await generateQuestions({
        text: targetText,
        title: targetTitle,
        count,
        difficulty,
        mode: state.settings.aiMode,
        apiKey: state.settings.apiKey,
        lang,
      });
      setActiveTitle(targetTitle);
      setQuestions(generated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : tx('Falha ao gerar exercícios.', 'Failed to generate quiz.'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {tx('Prática de Exercícios & Quiz', 'Practice Quizzes & Exercises')}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {tx(
            'Teste sua retenção com questões geradas sob medida, feedback imediato e revisão guiada.',
            'Test your retention with tailored multiple-choice questions, instant feedback, and guided review.',
          )}
        </p>
      </div>

      {questions ? (
        <QuizRunner
          questions={questions}
          materialTitle={activeTitle}
          difficulty={difficulty}
          onComplete={({ correct, total, percentage }) => {
            addAttempt({
              materialId: selectedMaterialId === 'all-subject' ? null : selectedMaterialId,
              materialTitle: activeTitle,
              total,
              correct,
              percentage,
              difficulty,
            });
          }}
          onRetryWrong={(wrong) => setQuestions([...wrong])}
          onGenerateNew={() => setQuestions(null)}
        />
      ) : (
        <>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tx('Filtrar por Matéria', 'Filter by Subject')}
                </label>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="all">{tx('Todas as matérias', 'All subjects')}</option>
                  {state.subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tx('Material de Base', 'Source Material')}
                </label>
                <select
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {availableMaterials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                  {availableMaterials.length > 1 && (
                    <option value="all-subject">
                      {tx(
                        `Combinar todos os materiais listados (${availableMaterials.length})`,
                        `Combine all listed materials (${availableMaterials.length})`,
                      )}
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tx('Quantidade de Questões', 'Number of Questions')}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCount(n)}
                      className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                        count === n
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {n} {tx('questões', 'questions')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tx('Nível de Dificuldade', 'Difficulty Level')}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['facil', 'medio', 'dificil'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                        difficulty === d
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {difficultyLabel(d)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={loading || state.materials.length === 0}
                onClick={handleStartQuiz}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {tx('Elaborando questões...', 'Generating questions...')}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {tx('Iniciar Simulado Interativo', 'Start Interactive Quiz')}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {tx('Histórico de Prática', 'Practice History')} ({state.attempts.length})
              </h2>
            </div>

            {state.attempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <BrainCircuit className="mx-auto h-6 w-6 text-slate-400" />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {tx(
                    'Seus resultados aparecerão aqui após concluir o primeiro quiz.',
                    'Your scores will appear here after completing your first quiz.',
                  )}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.attempts.slice(0, 8).map((att) => (
                    <div
                      key={att.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {att.materialTitle}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(att.date).toLocaleDateString(locale)} · {tx('Nível', 'Level')}{' '}
                          {difficultyLabel(att.difficulty)}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {att.correct}/{att.total} {tx('acertos', 'correct')}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            att.percentage >= 70
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : att.percentage >= 50
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          }`}
                        >
                          {att.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
