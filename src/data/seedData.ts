import type { StudyState } from '../types/study';

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const seedState: StudyState = {
  subjects: [
    { id: 'subj-historia', name: 'História', color: '#f59e0b', icon: 'Landmark' },
    { id: 'subj-programacao', name: 'Programação', color: '#6366f1', icon: 'Code2' },
    { id: 'subj-biologia', name: 'Biologia', color: '#10b981', icon: 'Leaf' },
  ],
  materials: [
    {
      id: 'mat-revolucao',
      subjectId: 'subj-historia',
      title: 'Revolução Francesa — causas e consequências',
      tags: ['revolução', 'frança', 'iluminismo'],
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      content: `A Revolução Francesa foi um período de radical mudança política e social na França que teve início em 1789 e durou até 1799. Suas causas estavam ligadas à crise financeira do Estado, ao descontentamento da população com os impostos e à influência das ideias iluministas, que defendiam liberdade, igualdade e fraternidade.

A sociedade francesa era dividida em três estados: o Primeiro Estado (clero), o Segundo Estado (nobreza) e o Terceiro Estado (povo comum), que pagava a maior parte dos impostos. A crise das colheitas e o aumento do preço do pão agravaram a insatisfação popular.

Em 1789, a Assembleia Nacional foi formada e a Bastilha foi tomada em 14 de julho, data que simboliza o início da revolução. A Declaração dos Direitos do Homem e do Cidadão proclamou a igualdade perante a lei e os direitos fundamentais.

A revolução passou por fases radicais, incluindo o período do Terror, liderado por Robespierre, com execuções em massa na guilhotina. Em 1799, Napoleão Bonaparte tomou o poder, encerrando a experiência revolucionária, mas mantendo parte de suas conquistas, como o Código Civil.

Suas consequências foram profundas: fim do feudalismo, ascensão da burguesia, difusão das ideias democráticas e nacionalismo na Europa. A Revolução Francesa influenciou movimentos liberais e democráticos em todo o mundo.`,
    },
    {
      id: 'mat-react-hooks',
      subjectId: 'subj-programacao',
      title: 'React Hooks — useState, useEffect e useMemo',
      tags: ['react', 'hooks', 'frontend'],
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0),
      content: `Hooks são funções especiais do React que permitem usar estado e outros recursos em componentes funcionais. Eles foram introduzidos na versão 16.8 e revolucionaram a forma de escrever componentes.

O useState é o hook mais básico: ele cria uma variável de estado e uma função para atualizá-la. O estado é preservado entre renderizações e, quando atualizado, dispara uma nova renderização do componente. É ideal para contadores, formulários e qualquer dado que muda com a interação do usuário.

O useEffect sincroniza o componente com sistemas externos, como chamadas de API, timers e manipulação do DOM. Ele recebe uma função e um array de dependências. Se o array for omitido, roda após cada renderização; se for vazio, roda apenas na montagem. A função pode retornar uma função de limpeza, executada antes da próxima execução ou na desmontagem.

O useMemo otimiza o desempenho memorizando o resultado de um cálculo custoso. Ele recalcula apenas quando uma das dependências muda, evitando trabalho desnecessário a cada renderização. Já o useCallback memoriza a função em si, útil para passar callbacks a componentes filhos memoizados.

As regras dos Hooks são essenciais: chame-os sempre no topo do componente, nunca dentro de loops, condições ou funções aninhadas, e apenas em componentes React ou hooks customizados.`,
    },
    {
      id: 'mat-fotossintese',
      subjectId: 'subj-biologia',
      title: 'Fotossíntese — processo e importância',
      tags: ['fotossíntese', 'plantas', 'energia'],
      createdAt: daysAgo(3),
      updatedAt: daysAgo(2),
      content: `A fotossíntese é o processo pelo qual plantas, algas e algumas bactérias convertem luz solar, água e dióxido de carbono em glicose e oxigênio. Ela ocorre principalmente nas folhas, dentro de organelas chamadas cloroplastos, que contêm o pigmento verde clorofila.

A equação geral da fotossíntese é: 6CO2 + 6H2O + luz solar → C6H12O6 + 6O2. Ou seja, seis moléculas de dióxido de carbono mais seis de água, na presença de luz, produzem uma molécula de glicose e seis de oxigênio.

O processo acontece em duas etapas: a fase clara (fotoquímica) e a fase escura (química). Na fase clara, que ocorre nos tilacoides, a luz é absorvida e a água é quebrada (fotólise), liberando oxigênio e produzindo ATP e NADPH. Na fase escura, que ocorre no estroma, o ciclo de Calvin usa o ATP e o NADPH para fixar o carbono e produzir glicose.

A fotossíntese é fundamental para a vida na Terra: produz praticamente todo o oxigênio da atmosfera, forma a base das cadeias alimentares e regula o clima ao absorver dióxido de carbono. Fatores como intensidade de luz, concentração de CO2 e temperatura influenciam sua taxa.`,
    },
  ],
  summaries: [
    {
      id: 'sum-seed-1',
      materialId: 'mat-react-hooks',
      materialTitle: 'React Hooks — useState, useEffect e useMemo',
      style: 'bullets',
      createdAt: daysAgo(0),
      content: `## Tópicos-chave — React Hooks

### Visão Geral
Hooks são funções especiais introduzidas no React 16.8 para gerenciar estado e ciclo de vida em componentes funcionais.

### Pontos Essenciais
• useState cria estado local preservado entre renderizações e dispara re-render ao atualizar.
• useEffect sincroniza o componente com sistemas externos (APIs, timers, DOM) controlado por array de dependências.
• useMemo memoriza o retorno de cálculos pesados; useCallback memoriza referências de funções.
• Regras fundamentais: invocar sempre no topo do componente, nunca dentro de loops ou condicionais.

### Palavras-chave para Revisão
useState · useEffect · useMemo · useCallback · Componentes Funcionais`,
    },
  ],
  attempts: [
    { id: 'att-seed-1', materialId: 'mat-react-hooks', materialTitle: 'React Hooks — useState, useEffect e useMemo', total: 5, correct: 4, percentage: 80, difficulty: 'medio', date: daysAgo(0) },
    { id: 'att-seed-2', materialId: 'mat-fotossintese', materialTitle: 'Fotossíntese — processo e importância', total: 5, correct: 4, percentage: 80, difficulty: 'facil', date: daysAgo(1) },
    { id: 'att-seed-3', materialId: 'mat-revolucao', materialTitle: 'Revolução Francesa — causas e consequências', total: 3, correct: 3, percentage: 100, difficulty: 'medio', date: daysAgo(2) },
  ],
  flashcards: [
    {
      id: 'fc-1',
      subjectId: 'subj-programacao',
      materialId: 'mat-react-hooks',
      front: 'Qual a diferença prática entre useMemo e useCallback no React?',
      back: 'O useMemo memoriza o RESULTADO de um cálculo custoso, enquanto o useCallback memoriza a própria FUNÇÃO para manter estabilidade referencial em filhos memoizados.',
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: daysAgo(0),
      lastReviewedAt: null,
    },
    {
      id: 'fc-2',
      subjectId: 'subj-programacao',
      materialId: 'mat-react-hooks',
      front: 'O que acontece quando passamos um array vazio [] para o useEffect?',
      back: 'O efeito executa apenas uma única vez após a montagem inicial do componente (e sua limpeza roda na desmontagem).',
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: daysAgo(0),
      lastReviewedAt: null,
    },
    {
      id: 'fc-3',
      subjectId: 'subj-biologia',
      materialId: 'mat-fotossintese',
      front: 'Onde ocorrem a Fase Clara e a Fase Escura da fotossíntese?',
      back: 'A Fase Clara (fotoquímica, fotólise da água) ocorre nos tilacoides; a Fase Escura (Ciclo de Calvin, fixação do carbono) ocorre no estroma do cloroplasto.',
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: daysAgo(0),
      lastReviewedAt: null,
    },
    {
      id: 'fc-4',
      subjectId: 'subj-historia',
      materialId: 'mat-revolucao',
      front: 'Como era dividida a sociedade estamental francesa antes de 1789?',
      back: 'Primeiro Estado (clero), Segundo Estado (nobreza) e Terceiro Estado (burguesia, camponeses e trabalhadores urbanos, que arcavam com os impostos).',
      intervalDays: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: daysAgo(0),
      lastReviewedAt: null,
    },
    {
      id: 'fc-5',
      subjectId: 'subj-biologia',
      materialId: 'mat-fotossintese',
      front: 'Qual é a equação química geral balanceada da fotossíntese?',
      back: '6CO₂ + 6H₂O + luz solar → C₆H₁₂O₆ (glicose) + 6O₂ (oxigênio).',
      intervalDays: 3,
      easeFactor: 2.6,
      repetitions: 2,
      nextReviewAt: daysAgo(-2),
      lastReviewedAt: daysAgo(1),
    },
  ],
  tasks: [
    {
      id: 'tsk-1',
      subjectId: 'subj-programacao',
      title: 'Praticar quiz difícil sobre regras dos React Hooks',
      status: 'todo',
      priority: 'alta',
      dueDate: daysFromNow(1),
      createdAt: daysAgo(1),
    },
    {
      id: 'tsk-2',
      subjectId: 'subj-biologia',
      title: 'Revisar flashcards do Ciclo de Calvin e fotólise',
      status: 'doing',
      priority: 'media',
      dueDate: daysFromNow(2),
      createdAt: daysAgo(2),
    },
    {
      id: 'tsk-3',
      subjectId: 'subj-historia',
      title: 'Gerar mapa de conceitos da Revolução Francesa',
      status: 'done',
      priority: 'baixa',
      dueDate: daysFromNow(0),
      createdAt: daysAgo(3),
    },
  ],
  focusSessions: [
    { id: 'foc-1', subjectId: 'subj-programacao', subjectName: 'Programação', minutes: 25, completedAt: daysAgo(0) },
    { id: 'foc-2', subjectId: 'subj-biologia', subjectName: 'Biologia', minutes: 25, completedAt: daysAgo(1) },
    { id: 'foc-3', subjectId: 'subj-historia', subjectName: 'História', minutes: 50, completedAt: daysAgo(2) },
  ],
  tutorHistory: {},
  xpBonus: 50,
  settings: { theme: 'light', apiKey: '', aiMode: 'demo' },
};
