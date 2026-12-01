import { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  Check,
  Copy,
  Download,
  FileText,
  ListChecks,
  Loader2,
  Lightbulb,
  Network,
  Pencil,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { generateSummary } from '../services/aiService';
import type { StudyStore } from '../hooks/useStudyStore';
import type { SummaryStyle } from '../types/study';

interface SummariesProps {
  store: StudyStore;
  preselectedMaterialId?: string;
}

function renderFormattedText(content: string) {
  return content.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2.5" />;
    if (trimmed.startsWith('## ')) {
      return (
        <h3 key={i} className="text-lg font-bold text-slate-900 dark:text-white">
          {trimmed.slice(3)}
        </h3>
      );
    }
    if (trimmed.startsWith('### ')) {
      return (
        <h4
          key={i}
          className="mt-3 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400"
        >
          {trimmed.slice(4)}
        </h4>
      );
    }
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{part}</span>
          ),
        )}
      </p>
    );
  });
}

export function Summaries({ store, preselectedMaterialId }: SummariesProps) {
  const { tx, lang, locale, summaryStyleLabel } = useI18n();
  const { state, addSummary, updateSummary, deleteSummary } = store;

  const [sourceMode, setSourceMode] = useState<'saved' | 'paste'>('saved');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    preselectedMaterialId || state.materials[0]?.id || '',
  );
  const [pastedTitle, setPastedTitle] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [style, setStyle] = useState<SummaryStyle>('bullets');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [activeSummaryId, setActiveSummaryId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const styleOptions: Array<{
    id: SummaryStyle;
    label: string;
    desc: string;
    icon: typeof ListChecks;
  }> = [
    {
      id: 'bullets',
      label: tx('Tópicos-chave', 'Key Bullet Points'),
      desc: tx(
        'Bullet points diretos com ideias centrais e termos de revisão.',
        'Concise bullet points with main ideas and review keywords.',
      ),
      icon: ListChecks,
    },
    {
      id: 'feynman',
      label: tx('Explicação Feynman', 'Feynman Explanation'),
      desc: tx(
        'Linguagem simples, passo a passo intuitivo e autoavaliação.',
        'Plain language, intuitive step-by-step breakdown, and self-check.',
      ),
      icon: Lightbulb,
    },
    {
      id: 'concepts',
      label: tx('Mapa de Conceitos', 'Concept Map & Definitions'),
      desc: tx(
        'Definições estruturadas e conexões entre os termos do texto.',
        'Structured definitions and relationships across core terms.',
      ),
      icon: Network,
    },
  ];

  useEffect(() => {
    if (preselectedMaterialId) {
      setSourceMode('saved');
      setSelectedMaterialId(preselectedMaterialId);
    }
  }, [preselectedMaterialId]);

  const handleGenerate = async () => {
    setError('');
    setSavedFeedback(false);
    const material = state.materials.find((m) => m.id === selectedMaterialId);
    const text = sourceMode === 'saved' ? material?.content ?? '' : pastedText;
    const title =
      sourceMode === 'saved'
        ? material?.title ?? tx('Material', 'Material')
        : pastedTitle.trim() || tx('Texto Avulso', 'Custom Text');

    if (!text.trim()) {
      setError(
        tx(
          'Selecione um material válido ou cole um texto para resumir.',
          'Select a valid material or paste text to summarize.',
        ),
      );
      return;
    }

    setLoading(true);
    try {
      const result = await generateSummary({
        text,
        title,
        style,
        mode: state.settings.aiMode,
        apiKey: state.settings.apiKey,
        lang,
      });
      setGeneratedText(result);
      setActiveSummaryId(null);
      setIsEditing(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : tx('Erro inesperado ao gerar resumo.', 'Unexpected error generating summary.'),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedText) return;
    await navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMd = () => {
    if (!generatedText) return;
    const blob = new Blob([generatedText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyai-summary-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    if (!generatedText.trim()) return;
    if (activeSummaryId) {
      updateSummary(activeSummaryId, generatedText);
    } else {
      const material = state.materials.find((m) => m.id === selectedMaterialId);
      const created = addSummary({
        materialId: sourceMode === 'saved' ? material?.id ?? null : null,
        materialTitle:
          sourceMode === 'saved'
            ? material?.title ?? tx('Material', 'Material')
            : pastedTitle.trim() || tx('Texto Avulso', 'Custom Text'),
        style,
        content: generatedText,
      });
      setActiveSummaryId(created.id);
    }
    setIsEditing(false);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2200);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {tx('Gerador de Resumos com IA', 'AI Summary Generator')}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {tx(
            'Transforme anotações extensas em sínteses estruturadas para revisão rápida.',
            'Turn long readings and notes into structured syntheses for rapid review.',
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setSourceMode('saved')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                sourceMode === 'saved'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tx('Material da Biblioteca', 'From Library')}
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('paste')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                sourceMode === 'paste'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tx('Colar Texto na Hora', 'Paste Text Now')}
            </button>
          </div>

          {sourceMode === 'saved' ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tx('Escolha o Material', 'Choose Material')}
              </label>
              <select
                value={selectedMaterialId}
                onChange={(e) => setSelectedMaterialId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {state.materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                value={pastedTitle}
                onChange={(e) => setPastedTitle(e.target.value)}
                placeholder={tx('Título opcional do resumo...', 'Optional summary title...')}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <textarea
                rows={5}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={tx(
                  'Cole aqui o artigo, capítulo ou anotação para resumir...',
                  'Paste your article, chapter, or notes here...',
                )}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {tx('Estilo do Resumo', 'Summary Style')}
            </label>
            <div className="space-y-2">
              {styleOptions.map((opt) => {
                const Icon = opt.icon;
                const active = style === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStyle(opt.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-500/15'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {opt.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {tx('Analisando material...', 'Analyzing material...')}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {tx('Gerar Resumo Inteligente', 'Generate Smart Summary')}
              </>
            )}
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          {loading ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                {tx('Analisando material...', 'Analyzing material...')}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {tx(
                  'Extraindo conceitos principais e estruturando sua síntese de estudo.',
                  'Extracting core concepts and structuring your study synthesis.',
                )}
              </p>
            </div>
          ) : !generatedText ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                <FileText className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
                {tx('Seu resumo aparecerá aqui', 'Your summary will appear here')}
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                {tx(
                  'Selecione um material ao lado, escolha o formato desejado e clique em Gerar Resumo Inteligente.',
                  'Pick a material on the left, choose a style, and click Generate Smart Summary.',
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {tx('Resultado Gerado', 'Generated Output')}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {isEditing ? tx('Visualizar', 'Preview') : tx('Editar', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? tx('Copiado!', 'Copied!') : tx('Copiar', 'Copy')}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMd}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .MD
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    {savedFeedback ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {savedFeedback ? tx('Salvo!', 'Saved!') : tx('Salvar Resumo', 'Save Summary')}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <textarea
                  rows={14}
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              ) : (
                <div className="space-y-1.5 rounded-xl bg-slate-50/80 p-5 dark:bg-slate-800/50">
                  {renderFormattedText(generatedText)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {tx('Resumos Salvos', 'Saved Summaries')} ({state.summaries.length})
        </h2>
        {state.summaries.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {tx(
              'Nenhum resumo salvo ainda. Gere e salve seu primeiro resumo acima.',
              'No saved summaries yet. Generate and save your first summary above.',
            )}
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {state.summaries.map((sum) => (
              <div
                key={sum.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
                      {summaryStyleLabel(sum.style)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(sum.createdAt).toLocaleDateString(locale)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                    {sum.materialTitle}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs text-slate-500 dark:text-slate-400">
                    {sum.content.replace(/^#+ /gm, '')}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedText(sum.content);
                      setActiveSummaryId(sum.id);
                      setStyle(sum.style);
                      setIsEditing(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    {tx('Abrir no visualizador', 'Open in viewer')}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSummary(sum.id)}
                    aria-label={tx('Excluir resumo', 'Delete summary')}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
