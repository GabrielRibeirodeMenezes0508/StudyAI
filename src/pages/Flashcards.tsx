import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Layers,
  Loader2,
  Plus,
  RotateCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { SubjectIcon } from '../components/SubjectIcon';
import { useI18n } from '../i18n/I18nContext';
import { generateFlashcards } from '../services/aiService';
import type { StudyStore } from '../hooks/useStudyStore';
import type { FlashcardRating } from '../types/study';

interface FlashcardsProps {
  store: StudyStore;
}

export function Flashcards({ store }: FlashcardsProps) {
  const { tx, lang } = useI18n();
  const { state, addFlashcards, reviewFlashcard, deleteFlashcard } = store;

  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [onlyDue, setOnlyDue] = useState<boolean>(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [genMaterialId, setGenMaterialId] = useState(state.materials[0]?.id ?? '');
  const [genCount, setGenCount] = useState(4);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [manualOpen, setManualOpen] = useState(false);
  const [manualSubj, setManualSubj] = useState(state.subjects[0]?.id ?? '');
  const [manualFront, setManualFront] = useState('');
  const [manualBack, setManualBack] = useState('');

  const filteredDeck = useMemo(() => {
    const now = Date.now();
    return state.flashcards.filter((card) => {
      const matchSubj = subjectFilter === 'all' || card.subjectId === subjectFilter;
      if (!matchSubj) return false;
      if (onlyDue) {
        return new Date(card.nextReviewAt).getTime() <= now;
      }
      return true;
    });
  }, [state.flashcards, subjectFilter, onlyDue]);

  useEffect(() => {
    setCurrentIdx(0);
    setFlipped(false);
  }, [subjectFilter, onlyDue]);

  const activeCard = filteredDeck[currentIdx] ?? filteredDeck[0];

  const handleRate = (rating: FlashcardRating) => {
    if (!activeCard) return;
    reviewFlashcard(activeCard.id, rating);
    setFlipped(false);
    setCurrentIdx((idx) => (idx >= filteredDeck.length - 1 ? 0 : idx));
  };

  const handleGenerateAi = async () => {
    setError('');
    const mat = state.materials.find((m) => m.id === genMaterialId);
    if (!mat) {
      setError(tx('Selecione um material da biblioteca.', 'Select a material from your library.'));
      return;
    }
    setGenerating(true);
    try {
      const pairs = await generateFlashcards({
        text: mat.content,
        title: mat.title,
        count: genCount,
        mode: state.settings.aiMode,
        apiKey: state.settings.apiKey,
        lang,
      });
      addFlashcards(
        pairs.map((p) => ({
          subjectId: mat.subjectId,
          materialId: mat.id,
          front: p.front,
          back: p.back,
        })),
      );
      setOnlyDue(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tx('Erro ao gerar flashcards.', 'Error generating flashcards.'),
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualFront.trim() || !manualBack.trim() || !manualSubj) return;
    addFlashcards([
      {
        subjectId: manualSubj,
        materialId: null,
        front: manualFront.trim(),
        back: manualBack.trim(),
      },
    ]);
    setManualFront('');
    setManualBack('');
    setManualOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {tx(
              'Flashcards & Repetição Espaçada (SM-2)',
              'Flashcards & Spaced Repetition (SM-2)',
            )}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tx(
              'Memorize conceitos a longo prazo: o algoritmo agenda revisões conforme sua facilidade.',
              'Master concepts long-term: the SM-2 algorithm schedules reviews based on your recall ease.',
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          {tx('Novo Flashcard Manual', 'New Manual Flashcard')}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">{tx('Todas as matérias', 'All subjects')}</option>
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setOnlyDue(true)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    onlyDue
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tx('Para Hoje', 'Due Today')} ({store.stats.dueFlashcardsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyDue(false)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    !onlyDue
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tx('Todos', 'All Cards')} ({state.flashcards.length})
                </button>
              </div>
            </div>
          </div>

          {!activeCard ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {tx('Revisão em dia!', 'All caught up!')}
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                {tx(
                  'Você concluiu todos os cartões pendentes para hoje. Gere novos flashcards com IA ao lado ou alterne para Todos.',
                  'You have finished all cards due for today. Generate new AI flashcards on the right or switch to All Cards.',
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className="group relative flex min-h-[280px] cursor-pointer flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-soft transition hover:border-indigo-400 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
              >
                <div className="flex items-center justify-between text-xs">
                  {(() => {
                    const subj = state.subjects.find((s) => s.id === activeCard.subjectId);
                    return subj ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold"
                        style={{ backgroundColor: `${subj.color}18`, color: subj.color }}
                      >
                        <SubjectIcon name={subj.icon} className="h-3.5 w-3.5" />
                        {subj.name}
                      </span>
                    ) : (
                      <span />
                    );
                  })()}
                  <span className="font-medium text-slate-400">
                    {tx('Cartão', 'Card')} {currentIdx + 1} {tx('de', 'of')} {filteredDeck.length} ·{' '}
                    {activeCard.intervalDays === 0
                      ? tx('Novo', 'New')
                      : `${tx('Intervalo', 'Interval')} ${activeCard.intervalDays}d`}
                  </span>
                </div>

                <div className="my-auto py-6 text-center">
                  <span
                    className={`mb-2 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      flipped
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    }`}
                  >
                    {flipped ? tx('Verso — Resposta', 'Back — Answer') : tx('Frente — Pergunta', 'Front — Question')}
                  </span>
                  <p className="mt-2 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
                    {flipped ? activeCard.back : activeCard.front}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-indigo-500">
                  <RotateCw className="h-3.5 w-3.5" />
                  {tx(
                    'Clique no cartão (ou pressione Espaço) para virar',
                    'Click card (or press Space) to flip',
                  )}
                </div>
              </div>

              {flipped && (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => handleRate('errei')}
                    className="rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {tx('Errei', 'Again')}
                    <span className="block text-[10px] font-normal opacity-80">
                      {tx('Rever hoje (+5 XP)', 'Today (+5 XP)')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('dificil')}
                    className="rounded-xl border border-amber-200 bg-amber-50 py-3 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                  >
                    {tx('Difícil', 'Hard')}
                    <span className="block text-[10px] font-normal opacity-80">~1d (+10 XP)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('bom')}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300"
                  >
                    {tx('Bom', 'Good')}
                    <span className="block text-[10px] font-normal opacity-80">3d+ (+15 XP)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('facil')}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 py-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    {tx('Fácil', 'Easy')}
                    <span className="block text-[10px] font-normal opacity-80">4–7d+ (+20 XP)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Gerador IA */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {tx('Gerar Deck Automático com IA', 'AI Auto-Deck Generator')}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {tx(
              'Transforme qualquer material salvo em cartões de pergunta e resposta prontos para repetição espaçada.',
              'Convert any saved material into active-recall Q&A cards ready for spaced repetition.',
            )}
          </p>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Material de Origem', 'Source Material')}
            </label>
            <select
              value={genMaterialId}
              onChange={(e) => setGenMaterialId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {state.materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Quantidade de Cartões', 'Number of Cards')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[3, 4, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setGenCount(n)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    genCount === n
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {n} {tx('cartões', 'cards')}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={generating || state.materials.length === 0}
            onClick={handleGenerateAi}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {tx('Extraindo conceitos...', 'Extracting concepts...')}
              </>
            ) : (
              <>
                <Layers className="h-4 w-4" />
                {tx('Gerar e Adicionar ao Deck', 'Generate & Add to Deck')}
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                {state.flashcards.length}
              </div>
              <div className="text-[11px] text-slate-500">{tx('Total no Deck', 'Total in Deck')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {store.stats.masteredFlashcardsCount}
              </div>
              <div className="text-[11px] text-slate-500">
                {tx('Dominados (3d+)', 'Mastered (3d+)')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {tx('Gerenciar Cartões', 'Manage Cards')} ({state.flashcards.length})
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {state.flashcards.map((card) => {
            const subj = state.subjects.find((s) => s.id === card.subjectId);
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold" style={{ color: subj?.color }}>
                      {subj?.name ?? tx('Geral', 'General')}
                    </span>
                    <span className="text-slate-400">
                      EF {card.easeFactor.toFixed(1)} · {card.intervalDays}d
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white">
                    {card.front}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {card.back}
                  </p>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => deleteFlashcard(card.id)}
                    aria-label={tx('Excluir flashcard', 'Delete flashcard')}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title={tx('Criar Flashcard Manual', 'Create Manual Flashcard')}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleCreateManual} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Matéria', 'Subject')}
            </label>
            <select
              value={manualSubj}
              onChange={(e) => setManualSubj(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {state.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Frente (Pergunta ou Conceito)', 'Front (Question or Concept)')}
            </label>
            <textarea
              rows={2}
              required
              value={manualFront}
              onChange={(e) => setManualFront(e.target.value)}
              placeholder={tx(
                'Ex: O que afirma a 2ª Lei de Newton?',
                "E.g. What does Newton's Second Law state?",
              )}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Verso (Resposta Objetiva)', 'Back (Concise Answer)')}
            </label>
            <textarea
              rows={3}
              required
              value={manualBack}
              onChange={(e) => setManualBack(e.target.value)}
              placeholder={tx(
                'Ex: A força resultante é igual ao produto da massa pela aceleração (F = m·a).',
                'E.g. Net force equals mass times acceleration (F = m·a).',
              )}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {tx('Cancelar', 'Cancel')}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {tx('Salvar Cartão', 'Save Card')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
