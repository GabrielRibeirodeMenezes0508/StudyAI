# StudyAI — Assistente de Estudos com IA / AI Study Assistant (SaaS v2)

Aplicação web moderna e responsiva **100% client-side** para potencializar o estudo ativo, com **interface bilíngue (`🇧🇷 Português Brasileiro` ↔ `🇺🇸 English`)**, tela inicial obrigatória de **Login/Cadastro**, resumos inteligentes, quizzes interativos, flashcards com repetição espaçada (SM-2), tutor socrático com IA, timer Pomodoro persistente, planejador Kanban e gamificação completa.

Modern, responsive **100% client-side** web app for active learning featuring a **bilingual (`🇧🇷 pt-BR` ↔ `🇺🇸 en`) interface**, mandatory **Login/Registration startup screen**, AI summaries, interactive quizzes, SM-2 spaced-repetition flashcards, Socratic AI Tutor, persistent Pomodoro timer, Kanban study planner, and XP/Level gamification.

---

## Principais Funcionalidades / Key Features

- **Interface Bilíngue (`pt-BR` ↔ `en`)**: Alterne instantaneamente entre Português Brasileiro e Inglês na tela de Login/Cadastro, na barra lateral/topo, na paleta `Ctrl+K` ou nas Configurações — traduzindo interface, datas, gamificação e o idioma de saída das respostas geradas pela IA.
- **Início Sempre na Tela de Login & Cadastro**: Ao abrir o aplicativo, o usuário sempre inicia na tela de autenticação (`Auth.tsx`), com opção de lembrar o e-mail para preenchimento rápido, medidor de força de senha, hash com salt, conta Demo em 1 clique (`demo@studyai.com` / `123456`) e isolamento total de dados por estudante (`studyai:state:v2:${userId}`).
- **Dashboard & Gamificação**: XP acumulado, barra de Nível com títulos evolutivos, ofensiva de estudo (*streak*), gráfico semanal de 7 dias e conquistas desbloqueáveis.
- **Biblioteca de Materiais**: CRUD de matérias com cores e ícones, importação direta de arquivos `.txt`/`.md`, busca textual e atalhos para gerar Resumo, Quiz ou conversar com o Tutor IA.
- **Gerador de Resumos com IA**: Três estilos (`Tópicos / Bullet Points`, `Técnica Feynman`, `Conceitos-Chave & Glossário`), edição inline, cópia rápida e exportação em `.md`.
- **Exercícios & Simulados Interativos**: Múltipla escolha com níveis de dificuldade, feedback pedagógico imediato, modo *Refazer Apenas Erradas* e histórico de tentativas.
- **Flashcards & Repetição Espaçada (Algoritmo SM-2)**: Geração automática de cartões via IA ou criação manual, atalho de teclado (`Espaço`) para virar o cartão e agendamento inteligente de revisão (`Errei`, `Difícil`, `Bom`, `Fácil`).
- **Tutor IA Socrático**: Chat contextual ancorado no material selecionado (ou em toda a biblioteca) com sugestões rápidas e formatação rica.
- **Timer Pomodoro Persistente**: Continua rodando no mini-player da Sidebar enquanto você navega, com presets (`15m`, `25m`, `50m`), alerta sonoro via Web Audio API e registro por matéria.
- **Planejador Kanban**: Quadro em 3 colunas (*A Estudar*, *Em Andamento*, *Concluído*) com prioridades, prazos e recompensa de XP.
- **Command Palette (`Ctrl+K` / `Cmd+K`) & Configurações**: Busca global de ações/materiais, modo claro/escuro, motor IA duplo (**Modo Demo Local** sem chave ou **Google Gemini `gemini-2.0-flash`**) e backup/restauração em `.json`.

---

## Como Executar Localmente / Running Locally

```bash
npm install
npm run dev
```

Para gerar o bundle de produção / Production build:

```bash
npm run build
npm run preview
```
