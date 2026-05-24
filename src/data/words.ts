import type React from 'react';
import { Apple, Ball, Car, House, Sun, Tree } from '../components/3d/Models';
import type { ModelLabel } from '../components/3d/Product3DViewer';

export type WordData = {
  id: string;
  word: string;
  arabicTranslation: string;
  category: 'Nature' | 'Objects' | 'Vehicles' | 'Food' | 'Animals';
  color: string;
  sentence: string;
  arabicSentence: string;
  Model?: React.ComponentType<any>;
  glbPath?: string;
  posterPath?: string;
  labels?: ModelLabel[];
};

export const words: WordData[] = [
  {
    id: 'mosquito',
    word: 'Mosquito',
    arabicTranslation: 'بعوضة',
    category: 'Animals',
    color: 'bg-emerald-600',
    sentence: 'The mosquito is flying.',
    arabicSentence: 'البعوضة تطير.',
    glbPath: './mosquito_vfx_pbr.glb',
    labels: [
      { id: 'mosquito-head', text: 'Head', position: [-1.05, 0.12, 0.28], color: '#0f766e' },
      { id: 'mosquito-wings', text: 'Wings', position: [0.35, 0.55, 0.18], color: '#0ea5e9' },
      { id: 'mosquito-body', text: 'Body', position: [0.25, 0.08, 0.34], color: '#64748b' },
      { id: 'mosquito-legs', text: 'Legs', position: [0, -1.05, 0.18], color: '#84cc16' },
    ],
  },
  {
    id: 'chicken',
    word: 'Chicken',
    arabicTranslation: 'دجاجة',
    category: 'Animals',
    color: 'bg-orange-600',
    sentence: 'The chicken lays eggs.',
    arabicSentence: 'الدجاجة تبيض بيضًا.',
    glbPath: './animated_chicken_pbr.glb',
    labels: [
      { id: 'chicken-head', text: 'Head', position: [1, 1, 0.32], color: '#ef4444' },
      { id: 'chicken-beak', text: 'Beak', position: [1.45, 0.82, 0.34], color: '#f97316' },
      { id: 'chicken-wing', text: 'Wing', position: [0.1, 0.12, 0.55], color: '#a16207' },
      { id: 'chicken-tail', text: 'Tail', position: [-1.15, 0.45, 0.28], color: '#78350f' },
      { id: 'chicken-legs', text: 'Legs', position: [0.38, -1.25, 0.22], color: '#eab308' },
    ],
  },
  {
    id: 'apple',
    word: 'Apple',
    arabicTranslation: 'تفاحة',
    category: 'Food',
    color: 'bg-red-500',
    sentence: 'The apple is red.',
    arabicSentence: 'التفاحة لونها أحمر.',
    Model: Apple,
  },
  {
    id: 'sun',
    word: 'Sun',
    arabicTranslation: 'شمس',
    category: 'Nature',
    color: 'bg-yellow-400',
    sentence: 'The sun is hot and bright.',
    arabicSentence: 'الشمس حارة ومشرقة.',
    Model: Sun,
  },
  {
    id: 'car',
    word: 'Car',
    arabicTranslation: 'سيارة',
    category: 'Vehicles',
    color: 'bg-blue-500',
    sentence: 'The car goes beep beep!',
    arabicSentence: 'السيارة تطلق صوتًا!',
    Model: Car,
  },
  {
    id: 'tree',
    word: 'Tree',
    arabicTranslation: 'شجرة',
    category: 'Nature',
    color: 'bg-green-500',
    sentence: 'Birds live in the tree.',
    arabicSentence: 'الطيور تعيش في الشجرة.',
    Model: Tree,
  },
  {
    id: 'ball',
    word: 'Ball',
    arabicTranslation: 'كرة',
    category: 'Objects',
    color: 'bg-purple-500',
    sentence: 'I can bounce the ball.',
    arabicSentence: 'أنا ألعب بالكرة.',
    Model: Ball,
  },
  {
    id: 'house',
    word: 'House',
    arabicTranslation: 'منزل',
    category: 'Objects',
    color: 'bg-orange-500',
    sentence: 'This is my beautiful house.',
    arabicSentence: 'هذا منزلي الجميل.',
    Model: House,
  },
];
