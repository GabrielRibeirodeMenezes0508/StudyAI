import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Code2,
  Globe,
  Landmark,
  Leaf,
  type LucideProps,
} from 'lucide-react';

export const SUBJECT_ICONS = [
  { key: 'Landmark', labelPt: 'História', labelEn: 'History' },
  { key: 'Code2', labelPt: 'Código', labelEn: 'Coding' },
  { key: 'Leaf', labelPt: 'Biologia', labelEn: 'Biology' },
  { key: 'BookOpen', labelPt: 'Leitura', labelEn: 'Reading' },
  { key: 'Atom', labelPt: 'Ciências', labelEn: 'Science' },
  { key: 'Calculator', labelPt: 'Exatas', labelEn: 'Math' },
  { key: 'Globe', labelPt: 'Geografia', labelEn: 'Geography' },
  { key: 'Brain', labelPt: 'Geral', labelEn: 'General' },
] as const;

export const SUBJECT_COLORS = [
  '#6366f1',
  '#f59e0b',
  '#10b981',
  '#ec4899',
  '#0ea5e9',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Landmark,
  Code2,
  Leaf,
  BookOpen,
  Atom,
  Calculator,
  Globe,
  Brain,
};

interface SubjectIconProps extends LucideProps {
  name: string;
}

export function SubjectIcon({ name, ...props }: SubjectIconProps) {
  const Icon = ICON_MAP[name] ?? BookOpen;
  return <Icon {...props} />;
}
