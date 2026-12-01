import { useMemo, useState } from 'react';
import {
  BrainCircuit,
  Eye,
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { MaterialEditorModal } from '../components/MaterialEditorModal';
import { Modal } from '../components/Modal';
import { SUBJECT_COLORS, SUBJECT_ICONS, SubjectIcon } from '../components/SubjectIcon';
import { useI18n } from '../i18n/I18nContext';
import type { StudyStore } from '../hooks/useStudyStore';
import type { Material, View } from '../types/study';

interface MaterialsProps {
  store: StudyStore;
  onNavigate: (view: View, materialId?: string) => void;
  editorOpenExternal?: boolean;
  onConsumeExternalOpen?: () => void;
}

export function Materials({
  store,
  onNavigate,
  editorOpenExternal,
  onConsumeExternalOpen,
}: MaterialsProps) {
  const { tx, lang } = useI18n();
  const { state, addSubject, deleteSubject, addMaterial, updateMaterial, deleteMaterial } = store;

  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewingMaterial, setViewingMaterial] = useState<Material | null>(null);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [subjName, setSubjName] = useState('');
  const [subjColor, setSubjColor] = useState(SUBJECT_COLORS[0]);
  const [subjIcon, setSubjIcon] = useState<string>(SUBJECT_ICONS[0].key);

  const isEditorOpen = modalOpen || Boolean(editorOpenExternal);

  const closeEditor = () => {
    setModalOpen(false);
    setEditingMaterial(null);
    onConsumeExternalOpen?.();
  };

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.materials.filter((mat) => {
      const matchSubject = selectedSubject === 'all' || mat.subjectId === selectedSubject;
      if (!matchSubject) return false;
      if (!q) return true;
      return (
        mat.title.toLowerCase().includes(q) ||
        mat.content.toLowerCase().includes(q) ||
        mat.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [state.materials, selectedSubject, search]);

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjName.trim()) return;
    const created = addSubject({ name: subjName.trim(), color: subjColor, icon: subjIcon });
    setSelectedSubject(created.id);
    setSubjName('');
    setSubjectModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {tx('Biblioteca de Materiais', 'Materials Library')}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tx(
              'Organize pastas por matéria, importe arquivos .txt/.md e pesquise em tempo real.',
              'Organize subject folders, import .txt/.md files, and search in real time.',
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubjectModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FolderPlus className="h-4 w-4 text-indigo-500" />
            {tx('Nova Matéria', 'New Subject')}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingMaterial(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            {tx('Novo Material', 'New Material')}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            selectedSubject === 'all'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          {tx('Todas', 'All')} ({state.materials.length})
        </button>

        {state.subjects.map((subj) => {
          const count = state.materials.filter((m) => m.subjectId === subj.id).length;
          const active = selectedSubject === subj.id;
          return (
            <div key={subj.id} className="group relative inline-flex items-center">
              <button
                type="button"
                onClick={() => setSelectedSubject(subj.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
                style={active ? { backgroundColor: subj.color } : undefined}
              >
                <SubjectIcon
                  name={subj.icon}
                  className="h-3.5 w-3.5"
                  style={!active ? { color: subj.color } : undefined}
                />
                {subj.name}
                <span className={`text-[11px] ${active ? 'opacity-90' : 'text-slate-400'}`}>
                  ({count})
                </span>
              </button>
              {state.subjects.length > 1 && active && (
                <button
                  type="button"
                  title={tx('Excluir matéria e seus materiais', 'Delete subject and its materials')}
                  onClick={() => {
                    deleteSubject(subj.id);
                    setSelectedSubject('all');
                  }}
                  className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={tx(
            'Buscar por título, tag ou trecho do conteúdo...',
            'Search by title, tag, or content excerpt...',
          )}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      {filteredMaterials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {tx('Nenhum material encontrado', 'No study materials found')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {tx(
              'Ajuste os filtros de busca ou adicione uma nova anotação de estudo.',
              'Try adjusting your search filters or add a new study note.',
            )}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredMaterials.map((mat) => {
            const subj = state.subjects.find((s) => s.id === mat.subjectId);
            const words = mat.content.trim().split(/\s+/).length;
            return (
              <article
                key={mat.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    {subj ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
                        style={{ backgroundColor: `${subj.color}18`, color: subj.color }}
                      >
                        <SubjectIcon name={subj.icon} className="h-3.5 w-3.5" />
                        {subj.name}
                      </span>
                    ) : (
                      <span />
                    )}
                    <span className="text-[11px] text-slate-400">
                      {words} {tx('palavras', 'words')}
                    </span>
                  </div>

                  <h3 className="mt-3 line-clamp-2 text-base font-semibold text-slate-900 dark:text-white">
                    {mat.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {mat.content}
                  </p>

                  {mat.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {mat.tags.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setViewingMaterial(mat)}
                      title={tx('Ler material', 'Read material')}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMaterial(mat);
                        setModalOpen(true);
                      }}
                      title={tx('Editar material', 'Edit material')}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMaterial(mat.id)}
                      title={tx('Excluir material', 'Delete material')}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onNavigate('summaries', mat.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Sparkles className="h-3 w-3 text-purple-500" />
                      {tx('Resumo', 'Summary')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('exercises', mat.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300"
                    >
                      <BrainCircuit className="h-3 w-3" />
                      Quiz
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MaterialEditorModal
        open={isEditorOpen}
        onClose={closeEditor}
        subjects={state.subjects}
        initial={editingMaterial}
        defaultSubjectId={selectedSubject !== 'all' ? selectedSubject : undefined}
        onSave={(data) => {
          if (editingMaterial) {
            updateMaterial(editingMaterial.id, data);
          } else {
            addMaterial(data);
          }
        }}
      />

      <Modal
        open={Boolean(viewingMaterial)}
        onClose={() => setViewingMaterial(null)}
        title={viewingMaterial?.title ?? tx('Leitura do Material', 'Read Material')}
        maxWidth="max-w-3xl"
      >
        {viewingMaterial && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {viewingMaterial.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  #{t}
                </span>
              ))}
            </div>
            <div className="whitespace-pre-line rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
              {viewingMaterial.content}
            </div>
            <div className="flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const id = viewingMaterial.id;
                  setViewingMaterial(null);
                  onNavigate('summaries', id);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <Sparkles className="h-4 w-4 text-purple-500" />
                {tx('Gerar Resumo deste texto', 'Summarize this text')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = viewingMaterial.id;
                  setViewingMaterial(null);
                  onNavigate('exercises', id);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <BrainCircuit className="h-4 w-4" />
                {tx('Praticar com Exercícios', 'Practice with Quiz')}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={subjectModalOpen}
        onClose={() => setSubjectModalOpen(false)}
        title={tx('Nova Matéria / Pasta', 'New Subject / Folder')}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Nome da Matéria', 'Subject Name')}
            </label>
            <input
              type="text"
              required
              value={subjName}
              onChange={(e) => setSubjName(e.target.value)}
              placeholder={tx(
                'Ex: Física, Direito Constitucional, Inglês...',
                'E.g. Physics, Algorithms, World History...',
              )}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Cor Identificadora', 'Color Badge')}
            </label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSubjColor(color)}
                  aria-label={color}
                  className={`h-8 w-8 rounded-full transition ${
                    subjColor === color
                      ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                      : ''
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Ícone', 'Icon')}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {SUBJECT_ICONS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSubjIcon(item.key)}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-[11px] font-medium transition ${
                    subjIcon === item.key
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400'
                  }`}
                >
                  <SubjectIcon name={item.key} className="h-4 w-4" />
                  {lang === 'en' ? item.labelEn : item.labelPt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSubjectModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {tx('Cancelar', 'Cancel')}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {tx('Criar Matéria', 'Create Subject')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
