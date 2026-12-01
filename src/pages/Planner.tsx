import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { SubjectIcon } from '../components/SubjectIcon';
import { useI18n } from '../i18n/I18nContext';
import type { StudyStore } from '../hooks/useStudyStore';
import type { TaskPriority, TaskStatus } from '../types/study';

interface PlannerProps {
  store: StudyStore;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  alta: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  media: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  baixa: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

export function Planner({ store }: PlannerProps) {
  const { tx, locale, priorityLabel } = useI18n();
  const { state, addTask, updateTaskStatus, deleteTask } = store;

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string>(state.subjects[0]?.id ?? '');
  const [priority, setPriority] = useState<TaskPriority>('media');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));

  const columns: Array<{ id: TaskStatus; title: string; badgeClass: string }> = [
    {
      id: 'todo',
      title: tx('A Estudar', 'To Study'),
      badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    {
      id: 'doing',
      title: tx('Em Andamento', 'In Progress'),
      badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    },
    {
      id: 'done',
      title: tx('Concluído (+20 XP)', 'Completed (+20 XP)'),
      badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      subjectId: subjectId || null,
      priority,
      status: 'todo',
      dueDate,
    });
    setTitle('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {tx('Planejador Kanban de Estudos', 'Kanban Study Planner')}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {tx(
            'Organize suas metas semanais de leitura, resumos e simulados. Concluir tarefas rende XP!',
            'Organize your weekly reading, summary, and quiz goals. Completing tasks earns XP!',
          )}
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-900"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tx(
            'Nova meta de estudo (ex: Resolver lista de Biologia Molecular)...',
            'New study goal (e.g. Solve Molecular Biology problem set)...',
          )}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:col-span-5 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />

        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 sm:col-span-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="">{tx('Sem matéria fixa', 'No fixed subject')}</option>
          {state.subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 sm:col-span-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="alta">{tx('Prioridade Alta', 'High Priority')}</option>
          <option value="media">{tx('Prioridade Média', 'Medium Priority')}</option>
          <option value="baixa">{tx('Prioridade Baixa', 'Low Priority')}</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 sm:col-span-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        />

        <div className="sm:col-span-12 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            {tx('Adicionar Meta ao Quadro', 'Add Goal to Board')}
          </button>
        </div>
      </form>

      <div className="grid gap-5 lg:grid-cols-3">
        {columns.map((col) => {
          const tasks = state.tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="flex min-h-[380px] flex-col rounded-2xl border border-slate-200 bg-slate-100/60 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${col.badgeClass}`}>
                  {col.title}
                </span>
                <span className="text-xs font-semibold text-slate-400">{tasks.length}</span>
              </div>

              <div className="flex-1 space-y-3">
                {tasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
                    {tx('Nenhuma tarefa nesta etapa', 'No tasks in this stage')}
                  </div>
                ) : (
                  tasks.map((task) => {
                    const subj = state.subjects.find((s) => s.id === task.subjectId);
                    return (
                      <div
                        key={task.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_STYLES[task.priority]}`}
                          >
                            {priorityLabel(task.priority)}
                          </span>
                          {subj && (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-semibold"
                              style={{ color: subj.color }}
                            >
                              <SubjectIcon name={subj.icon} className="h-3 w-3" />
                              {subj.name}
                            </span>
                          )}
                        </div>

                        <p
                          className={`mt-2.5 text-xs font-semibold leading-relaxed ${
                            task.status === 'done'
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {task.title}
                        </p>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 dark:border-slate-800">
                          <span className="inline-flex items-center gap-1">
                            {task.status === 'done' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Calendar className="h-3.5 w-3.5" />
                            )}
                            {task.dueDate
                              ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(locale)
                              : tx('Sem prazo', 'No due date')}
                          </span>

                          <div className="flex items-center gap-1">
                            {task.status !== 'todo' && (
                              <button
                                type="button"
                                title={tx('Mover para esquerda', 'Move left')}
                                onClick={() =>
                                  updateTaskStatus(
                                    task.id,
                                    task.status === 'done' ? 'doing' : 'todo',
                                  )
                                }
                                className="rounded p-1 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                              >
                                <ArrowLeft className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {task.status !== 'done' && (
                              <button
                                type="button"
                                title={tx('Avançar etapa', 'Advance stage')}
                                onClick={() =>
                                  updateTaskStatus(
                                    task.id,
                                    task.status === 'todo' ? 'doing' : 'done',
                                  )
                                }
                                className="rounded p-1 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                              >
                                {task.status === 'todo' ? (
                                  <Clock className="h-3.5 w-3.5" />
                                ) : (
                                  <ArrowRight className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              title={tx('Excluir meta', 'Delete goal')}
                              onClick={() => deleteTask(task.id)}
                              className="rounded p-1 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
