import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { useI18n } from '../i18n/I18nContext';
import type { Difficulty, QuizQuestion } from '../types/study';

interface QuizRunnerProps {
  questions: QuizQuestion[];
  materialTitle: string;
  difficulty: Difficulty;
  onComplete: (stats: { correct: number; total: number; percentage: number }) => void;
  onRetryWrong: (wrongQuestions: QuizQuestion[]) => void;
  onGenerateNew: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizRunner({
  questions,
  materialTitle,
  difficulty,
  onComplete,
  onRetryWrong,
  onGenerateNew,
}: QuizRunnerProps) {
  const { tx, difficultyLabel } = useI18n();
  const {
    answers,
    currentIndex,
    current: question,
    finished,
    answeredCount,
    progress,
    result,
    wrongQuestions,
    onSelectAnswer,
    goNext,
    goPrev,
    finish,
    setCurrentIndex,
  } = useQuiz(questions);

  const handleFinish = () => {
    finish();
    onComplete(result);
  };

  if (!question) return null;

  if (finished) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-soft sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Trophy className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {tx('Prática Concluída!', 'Practice Completed!')}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {materialTitle} · {tx('Nível', 'Level')} {difficultyLabel(difficulty)}
          </p>

          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {result.correct}/{result.total}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {tx('Pontuação', 'Score')}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
              <div
                className={`text-2xl font-bold ${
                  result.percentage >= 70
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : result.percentage >= 50
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {result.percentage}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {tx('Aproveitamento', 'Accuracy')}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {wrongQuestions.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {tx('Para revisar', 'To review')}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryWrong(wrongQuestions)}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-900/40"
              >
                <RotateCcw className="h-4 w-4" />
                {tx('Refazer exercícios errados', 'Retry missed questions')} ({wrongQuestions.length})
              </button>
            )}
            <button
              type="button"
              onClick={onGenerateNew}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Sparkles className="h-4 w-4" />
              {tx('Gerar novos exercícios', 'Generate new quiz')}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {tx('Revisão Questão por Questão', 'Question-by-Question Review')}
          </h3>
          {questions.map((q, idx) => {
            const userChoice = answers[q.id];
            const gotRight = userChoice === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-400">
                    {tx('Questão', 'Question')} {idx + 1}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      gotRight
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    }`}
                  >
                    {gotRight ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> {tx('Correta', 'Correct')}
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" />{' '}
                        {userChoice === undefined
                          ? tx('Em branco', 'Unanswered')
                          : tx('Incorreta', 'Incorrect')}
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm font-medium text-slate-900 dark:text-slate-100">
                  {q.question}
                </p>
                <div className="mt-3 space-y-1.5 text-xs">
                  {userChoice !== undefined && !gotRight && (
                    <div className="rounded-lg bg-rose-50 px-3 py-2 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
                      <strong>{tx('Sua resposta:', 'Your answer:')}</strong>{' '}
                      {OPTION_LETTERS[userChoice]}) {q.options[userChoice]}
                    </div>
                  )}
                  <div className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <strong>{tx('Resposta correta:', 'Correct answer:')}</strong>{' '}
                    {OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]}
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  <strong className="text-slate-800 dark:text-slate-200">
                    {tx('Justificativa:', 'Explanation:')}
                  </strong>{' '}
                  {q.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const chosen = answers[question.id];
  const hasAnswered = chosen !== undefined;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            {tx('Questão', 'Question')}{' '}
            <strong className="text-slate-900 dark:text-white">{currentIndex + 1}</strong>{' '}
            {tx('de', 'of')} {questions.length}
          </span>
          <span>
            {answeredCount} {tx('de', 'of')} {questions.length}{' '}
            {tx('respondidas', 'answered')} ({progress}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {questions.map((q, i) => {
            const ans = answers[q.id];
            const isCurrent = i === currentIndex;
            let pillStyle =
              'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400';
            if (ans !== undefined) {
              pillStyle =
                ans === q.correctIndex
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
            }
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(i)}
                className={`h-7 w-7 rounded-lg text-xs font-semibold transition ${pillStyle} ${
                  isCurrent ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-5">
        <p className="whitespace-pre-line text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
          {question.question}
        </p>
      </div>

      <div className="space-y-2.5">
        {question.options.map((optionText, idx) => {
          const isCorrect = idx === question.correctIndex;
          const isSelected = chosen === idx;

          let cardClasses =
            'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-indigo-500/50';
          if (hasAnswered) {
            if (isCorrect) {
              cardClasses =
                'border-emerald-500 bg-emerald-50/80 text-emerald-950 dark:border-emerald-500/80 dark:bg-emerald-950/40 dark:text-emerald-100';
            } else if (isSelected) {
              cardClasses =
                'border-rose-500 bg-rose-50/80 text-rose-950 dark:border-rose-500/80 dark:bg-rose-950/40 dark:text-rose-100';
            } else {
              cardClasses =
                'border-slate-200 bg-slate-50/60 opacity-65 dark:border-slate-800 dark:bg-slate-900/50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={hasAnswered}
              onClick={() => onSelectAnswer(question.id, idx, isCorrect)}
              className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${cardClasses}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  hasAnswered && isCorrect
                    ? 'bg-emerald-600 text-white'
                    : hasAnswered && isSelected
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                }`}
              >
                {OPTION_LETTERS[idx]}
              </span>
              <span className="flex-1 leading-relaxed">{optionText}</span>
              {hasAnswered && isCorrect && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              {hasAnswered && isSelected && !isCorrect && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <div
          className={`mt-5 rounded-xl border p-4 text-sm ${
            chosen === question.correctIndex
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          <div className="mb-1 flex items-center gap-1.5 font-semibold">
            <HelpCircle className="h-4 w-4" />
            {chosen === question.correctIndex
              ? tx('Excelente! Resposta correta.', 'Awesome! Correct answer.')
              : tx('Resposta incorreta — confira a explicação:', 'Incorrect answer — check the explanation:')}
          </div>
          <p className="text-xs leading-relaxed opacity-90">{question.explanation}</p>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {tx('Anterior', 'Previous')}
        </button>

        <div className="flex items-center gap-2.5">
          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {tx('Próxima', 'Next')}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {tx('Finalizar', 'Finish')}
              <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
