import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Eraser,
  Loader2,
  Send,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { askTutor } from '../services/aiService';
import type { StudyStore } from '../hooks/useStudyStore';
import type { ChatMessage } from '../types/study';

interface AiTutorProps {
  store: StudyStore;
  preselectedMaterialId?: string;
}

function renderBubbleMarkdown(text: string) {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="leading-relaxed">
        {parts.map((p, idx) =>
          p.startsWith('**') && p.endsWith('**') ? (
            <strong key={idx} className="font-semibold">
              {p.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{p}</span>
          ),
        )}
      </p>
    );
  });
}

export function AiTutor({ store, preselectedMaterialId }: AiTutorProps) {
  const { tx, lang } = useI18n();
  const { state, appendTutorMessages, clearTutorHistory } = store;

  const [selectedId, setSelectedId] = useState<string>(
    preselectedMaterialId || state.materials[0]?.id || 'all',
  );
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const quickPrompts =
    lang === 'en'
      ? [
          'Ask me a Socratic question about this text',
          'Create an everyday analogy for this topic',
          'What are the classic exam pitfalls here?',
          'Build a 3-step active review plan',
        ]
      : [
          'Me faça uma pergunta socrática sobre este texto',
          'Crie uma analogia simples do dia a dia',
          'Quais são as principais pegadinhas de prova aqui?',
          'Monte um plano de revisão em 3 etapas',
        ];

  useEffect(() => {
    if (preselectedMaterialId) {
      setSelectedId(preselectedMaterialId);
    }
  }, [preselectedMaterialId]);

  const messages = state.tutorHistory[selectedId] ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, thinking]);

  const sendMessage = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || thinking) return;

    const mat = state.materials.find((m) => m.id === selectedId);
    const contextText =
      selectedId === 'all'
        ? state.materials.map((m) => `## ${m.title}\n${m.content}`).join('\n\n')
        : mat?.content ?? '';
    const contextTitle =
      selectedId === 'all'
        ? tx('Toda a Biblioteca', 'Entire Library')
        : mat?.title ?? tx('Material de Estudo', 'Study Material');

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toISOString(),
    };

    setInput('');
    appendTutorMessages(selectedId, [userMsg]);
    setThinking(true);

    try {
      const reply = await askTutor({
        text: contextText,
        title: contextTitle,
        userMessage: clean,
        history: messages,
        mode: state.settings.aiMode,
        apiKey: state.settings.apiKey,
        lang,
      });

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date().toISOString(),
      };
      appendTutorMessages(selectedId, [botMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content:
          err instanceof Error
            ? err.message
            : tx('Não consegui responder agora.', 'Could not generate a response right now.'),
        timestamp: new Date().toISOString(),
      };
      appendTutorMessages(selectedId, [errMsg]);
    } finally {
      setThinking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {tx('Tutor IA Socrático', 'Socratic AI Tutor')}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {tx(
              'Tire dúvidas, peça analogias e treine raciocínio ativo conversando com seu material.',
              'Ask questions, request analogies, and train active reasoning grounded in your notes.',
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="max-w-xs rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {state.materials.map((m) => (
              <option key={m.id} value={m.id}>
                {tx('Contexto:', 'Context:')} {m.title}
              </option>
            ))}
            <option value="all">{tx('Contexto: Toda a Biblioteca', 'Context: Entire Library')}</option>
          </select>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => clearTutorHistory(selectedId)}
              title={tx('Limpar conversa', 'Clear chat')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <Eraser className="h-3.5 w-3.5" />
              {tx('Limpar', 'Clear')}
            </button>
          )}
        </div>
      </div>

      <div className="flex h-[540px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {tx('Olá! Sou seu Tutor Socrático.', 'Hi! I am your Socratic AI Tutor.')}
              </h3>
              <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                {tx(
                  'Estou lendo o material selecionado acima. Escolha uma sugestão rápida abaixo ou faça qualquer pergunta específica!',
                  'I am reading the material selected above. Pick a quick prompt below or ask any specific question!',
                )}
              </p>

              <div className="mt-6 flex max-w-xl flex-wrap justify-center gap-2">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Sparkles className="h-3 w-3 text-indigo-500" />
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  {renderBubbleMarkdown(m.content)}
                </div>

                {m.role === 'user' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    <UserIcon className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {thinking && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {tx(
                  'Consultando seu material e formulando resposta...',
                  'Reviewing your material and crafting response...',
                )}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tx(
                'Pergunte sobre um conceito, peça exemplos ou simule uma questão...',
                'Ask about a concept, request examples, or test your understanding...',
              )}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {tx('Enviar', 'Send')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
