import type { BrandImageKey } from '../brandAssets';
import type {
  ActivityQuestion,
  AgeGroup,
  EbookActivity,
  InteractiveEngineType,
  LearningCategoryId,
} from '../../types/app';

export const INTERACTIVE_TYPE_LABELS: Record<InteractiveEngineType, string> = {
  'solve-answer': 'Solve & Answer',
  'match-pairs': 'Match the Pairs',
  'drawing-colouring': 'Drawing & Colouring',
  'marking-writing': 'Marking & Tracing',
  'puzzle-brain': 'Puzzle & Brain Game',
  'alphabet-lab': 'Alphabet Interactive Lab',
  'numbers-lab': 'Numbers & Visual Math',
  'science-lab': 'Science Discovery Lab',
  'story-audio': 'Story & Voice Studio',
  'craft-guide': 'DIY Craft Workshop',
};

export interface RawActivitySpec {
  title: string;
  ageGroup: Exclude<AgeGroup, 'all'>;
  interactiveType: InteractiveEngineType;
  sceneEmoji: string;
  instructions: string;
  example: string;
  steps: string[];
  learningObjectives: string[];
  soundCue: string;
  materials?: string[];
  safetyNote?: string;
  keywords?: string[];
  checkIn: ActivityQuestion;
}

export interface MonthBatchConfig {
  monthId: number;
  monthName: string;
  startDay: number;
  category: LearningCategoryId;
  categoryLabel: string;
  accentColor: 'blue' | 'amber' | 'purple' | 'green' | 'orange';
  illustrationKey: BrandImageKey;
}

export function buildMonthActivities(
  config: MonthBatchConfig,
  specs: RawActivitySpec[]
): EbookActivity[] {
  return specs.map((spec, index) => {
    const dayOfMonth = index + 1;
    const dayNumber = config.startDay + index;
    const pageNumber = dayNumber;
    const id = `day-${String(dayNumber).padStart(3, '0')}`;

    const narrationText = `Day ${dayNumber}, Page ${pageNumber}. ${spec.title}. ${spec.instructions} Example: ${spec.example}`;

    return {
      id,
      monthId: config.monthId,
      monthName: config.monthName,
      dayNumber,
      dayOfMonth,
      pageNumber,
      title: spec.title,
      ageGroup: spec.ageGroup,
      category: config.category,
      categoryLabel: config.categoryLabel,
      instructions: spec.instructions,
      example: spec.example,
      steps: spec.steps,
      images: {
        illustrationKey: config.illustrationKey,
        caption: `${config.monthName} Day ${dayOfMonth} — ${spec.title}`,
        sceneEmoji: spec.sceneEmoji,
      },
      learningObjectives: spec.learningObjectives,
      interactiveType: spec.interactiveType,
      interactiveTypeLabel: INTERACTIVE_TYPE_LABELS[spec.interactiveType],
      audioInfo: {
        narrationText,
        defaultLang: 'en-IN',
        soundCue: spec.soundCue,
        estimatedDurationSec: Math.max(12, Math.round(narrationText.length / 11)),
      },
      accentColor: config.accentColor,
      materials: spec.materials,
      safetyNote: spec.safetyNote,
      keywords: [
        config.monthName.toLowerCase(),
        config.categoryLabel.toLowerCase(),
        INTERACTIVE_TYPE_LABELS[spec.interactiveType].toLowerCase(),
        `day ${dayNumber}`,
        `page ${pageNumber}`,
        ...(spec.keywords ?? []),
      ],
      checkIn: spec.checkIn,
    };
  });
}
