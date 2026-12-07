import React from 'react';
import {
  Award,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Globe2,
  HeartHandshake,
  Leaf,
  Music,
  Palette,
  Puzzle,
  Scissors,
  Type,
} from 'lucide-react';
import type { LearningCategoryId } from '../../types/app';

interface CategoryIconProps {
  category: LearningCategoryId | 'achievements';
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ category, className = 'h-6 w-6' }) => {
  switch (category) {
    case 'alphabet':
      return <Type className={className} />;
    case 'numbers':
      return <Calculator className={className} />;
    case 'drawing':
      return <Palette className={className} />;
    case 'science':
      return <FlaskConical className={className} />;
    case 'brain-games':
      return <Puzzle className={className} />;
    case 'storytelling':
      return <BookOpen className={className} />;
    case 'music-rhymes':
      return <Music className={className} />;
    case 'general-knowledge':
      return <Globe2 className={className} />;
    case 'crafts':
      return <Scissors className={className} />;
    case 'nature':
      return <Leaf className={className} />;
    case 'life-skills':
      return <Compass className={className} />;
    case 'family-fun':
      return <HeartHandshake className={className} />;
    case 'achievements':
      return <Award className={className} />;
    default:
      return <BookOpen className={className} />;
  }
};

export function getAccentClasses(accent: 'blue' | 'amber' | 'purple' | 'green' | 'orange') {
  switch (accent) {
    case 'blue':
      return {
        softBg: 'bg-blue-50',
        iconBg: 'bg-blue-600 text-white',
        text: 'text-blue-700',
        border: 'border-blue-100 hover:border-blue-300',
      };
    case 'amber':
      return {
        softBg: 'bg-amber-50',
        iconBg: 'bg-amber-500 text-white',
        text: 'text-amber-700',
        border: 'border-amber-100 hover:border-amber-300',
      };
    case 'purple':
      return {
        softBg: 'bg-purple-50',
        iconBg: 'bg-purple-600 text-white',
        text: 'text-purple-700',
        border: 'border-purple-100 hover:border-purple-300',
      };
    case 'green':
      return {
        softBg: 'bg-emerald-50',
        iconBg: 'bg-emerald-600 text-white',
        text: 'text-emerald-700',
        border: 'border-emerald-100 hover:border-emerald-300',
      };
    case 'orange':
      return {
        softBg: 'bg-orange-50',
        iconBg: 'bg-orange-500 text-white',
        text: 'text-orange-700',
        border: 'border-orange-100 hover:border-orange-300',
      };
  }
}
