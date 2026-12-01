import { useEffect, useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { Modal } from './Modal';
import type { Material, Subject } from '../types/study';

interface MaterialEditorModalProps {
  open: boolean;
  onClose: () => void;
  subjects: Subject[];
  initial?: Material | null;
  defaultSubjectId?: string;
  onSave: (data: { subjectId: string; title: string; tags: string[]; content: string }) => void;
}

export function MaterialEditorModal({
  open,
  onClose,
  subjects,
  initial,
  defaultSubjectId,
  onSave,
}: MaterialEditorModalProps) {
  const { tx } = useI18n();
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initial) {
      setSubjectId(initial.subjectId);
      setTitle(initial.title);
      setTagsInput(initial.tags.join(', '));
      setContent(initial.content);
    } else {
      setSubjectId(defaultSubjectId || subjects[0]?.id || '');
      setTitle('');
      setTagsInput('');
      setContent('');
    }
  }, [open, initial, defaultSubjectId, subjects]);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setContent(text);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.(txt|md)$/i, ''));
      }
    };
    reader.onerror = () =>
      setError(tx('Não foi possível ler o arquivo selecionado.', 'Could not read the selected file.'));
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) {
      setError(
        tx(
          'Selecione ou cadastre uma matéria antes de salvar.',
          'Please select or create a subject before saving.',
        ),
      );
      return;
    }
    if (!title.trim() || !content.trim()) {
      setError(
        tx('Preencha o título e o conteúdo do material.', 'Please fill in both title and content.'),
      );
      return;
    }
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    onSave({ subjectId, title: title.trim(), tags, content: content.trim() });
    onClose();
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        initial
          ? tx('Editar Material de Estudo', 'Edit Study Material')
          : tx('Novo Material de Estudo', 'New Study Material')
      }
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Matéria / Pasta', 'Subject / Folder')}
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Tags (separadas por vírgula)', 'Tags (comma-separated)')}
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={tx('ex: revisão, prova, capítulo 1', 'e.g. review, exam, chapter 1')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {tx('Título do Material', 'Material Title')}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tx(
              'Ex: Resumo de Termodinâmica — Leis e Processos',
              'E.g. Thermodynamics Notes — Laws & Processes',
            )}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Conteúdo Textual', 'Text Content')}
            </label>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <FileUp className="h-3.5 w-3.5 text-indigo-500" />
                {tx('Importar .txt / .md', 'Import .txt / .md')}
              </button>
            </div>
          </div>
          <textarea
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={tx(
              'Digite, cole suas anotações de aula ou importe um arquivo .txt/.md...',
              'Type, paste your class notes, or import a .txt/.md file...',
            )}
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <p className="mt-1 text-right text-[11px] text-slate-400">
            {wordCount} {tx('palavras', 'words')}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {tx('Cancelar', 'Cancel')}
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {initial ? tx('Salvar Alterações', 'Save Changes') : tx('Adicionar Material', 'Add Material')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
