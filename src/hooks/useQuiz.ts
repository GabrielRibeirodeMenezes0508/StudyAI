import { useCallback, useEffect, useMemo, useState } from 'react';
import type { QuizQuestion } from '../types/study';

/**
 * Hook de estado do quiz interativo.
 * Mapeia as respostas pelo ID da pergunta: answers: Record<string, number>
 */
export function useQuiz(questions: QuizQuestion[]) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [correctMap, setCorrectMap] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setAnswers({});
    setCorrectMap({});
    setCurrentIndex(0);
    setFinished(false);
  }, [questions]);

  const current = questions[currentIndex] as QuizQuestion | undefined;
  const answeredCount = Object.keys(answers).length;
  const progress = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  const onSelectAnswer = useCallback(
    (questionId: string, optionIndex: number, isCorrect: boolean) => {
      setAnswers((prev) => {
        if (prev[questionId] !== undefined) return prev;
        return { ...prev, [questionId]: optionIndex };
      });
      setCorrectMap((prev) => {
        if (prev[questionId] !== undefined) return prev;
        return { ...prev, [questionId]: isCorrect };
      });
    },
    [],
  );

  const goNext = useCallback(() => {
    setCurrentIndex((i) => Math.min(i + 1, Math.max(questions.length - 1, 0)));
  }, [questions.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => Math.max(i - 1, 0));
  }, []);

  const finish = useCallback(() => setFinished(true), []);

  const reset = useCallback(() => {
    setAnswers({});
    setCorrectMap({});
    setCurrentIndex(0);
    setFinished(false);
  }, []);

  const result = useMemo(() => {
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const percentage = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    return { correct, total: questions.length, percentage };
  }, [answers, questions]);

  const wrongQuestions = useMemo(
    () => questions.filter((q) => answers[q.id] !== q.correctIndex),
    [answers, questions],
  );

  return {
    answers,
    correctMap,
    currentIndex,
    current,
    finished,
    answeredCount,
    progress,
    result,
    wrongQuestions,
    onSelectAnswer,
    goNext,
    goPrev,
    finish,
    reset,
    setCurrentIndex,
  };
}
