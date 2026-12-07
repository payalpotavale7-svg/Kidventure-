import type { BrandImageKey } from '../data/brandAssets';
import type { BackgroundTrackId } from '../utils/audioEngine';
import type { NarrationSpeed } from '../utils/speech';

export type EntryStage = 'splash' | 'welcome' | 'auth' | 'app';

export type AppMode = 'child' | 'parent';

export type ChildScreen =
  | 'home'
  | 'monthly'
  | 'explore'
  | 'activity'
  | 'achievements';

export type ParentScreen = 'parent-dashboard' | 'settings';

export type ActiveScreen = ChildScreen | ParentScreen;

export type AgeGroup = '3-5' | '6-8' | '9-12' | 'all';

export type LearningCategoryId =
  | 'alphabet'
  | 'numbers'
  | 'drawing'
  | 'science'
  | 'brain-games'
  | 'storytelling'
  | 'music-rhymes'
  | 'general-knowledge'
  | 'crafts'
  | 'nature'
  | 'life-skills'
  | 'family-fun';

export type InteractiveEngineType =
  | 'solve-answer'
  | 'match-pairs'
  | 'drawing-colouring'
  | 'marking-writing'
  | 'puzzle-brain'
  | 'alphabet-lab'
  | 'numbers-lab'
  | 'science-lab'
  | 'story-audio'
  | 'craft-guide';

export type ActivityCompletionStatus = 'not-started' | 'in-progress' | 'completed';

export type AvatarId = 'tigo' | 'maya' | 'aarav' | 'star' | 'rocket' | 'owl';

export interface ChildProfile {
  id: string;
  nickname: string;
  ageGroup: Exclude<AgeGroup, 'all'>;
  avatar: AvatarId;
  createdAt: string;
}

export interface ParentAccount {
  mode: 'guest' | 'family';
  parentName: string;
  email?: string;
}

export interface AppSettings {
  language: string;
  backgroundMusic: boolean;
  backgroundTrack: BackgroundTrackId;
  soundEffects: boolean;
  musicVolume: number;
  voiceVolume: number;
  narrationSpeed: NarrationSpeed;
  reduceAnimations: boolean;
  dailyTimeLimitMinutes: number;
  ageFilter: AgeGroup;
  parentPin?: string;
  bedtimeModeEnabled: boolean;
  bedtimeStartHour: number;
  hiddenCategories: LearningCategoryId[];
  largeText: boolean;
  highContrast: boolean;
}

export interface ActivityQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface ActivityImageInfo {
  illustrationKey: BrandImageKey;
  caption: string;
  sceneEmoji: string;
}

export interface ActivityAudioInfo {
  narrationText: string;
  defaultLang: string;
  soundCue: string;
  estimatedDurationSec: number;
}

export interface EbookActivity {
  id: string;
  monthId: number;
  monthName: string;
  dayNumber: number;
  dayOfMonth: number;
  pageNumber: number;
  title: string;
  ageGroup: Exclude<AgeGroup, 'all'>;
  category: LearningCategoryId;
  categoryLabel: string;
  instructions: string;
  example: string;
  steps: string[];
  images: ActivityImageInfo;
  learningObjectives: string[];
  interactiveType: InteractiveEngineType;
  interactiveTypeLabel: string;
  audioInfo: ActivityAudioInfo;
  accentColor: 'blue' | 'amber' | 'purple' | 'green' | 'orange';
  materials?: string[];
  safetyNote?: string;
  keywords: string[];
  checkIn: ActivityQuestion;
}

export interface MonthOverview {
  id: number;
  name: string;
  shortName: string;
  theme: string;
  category: LearningCategoryId;
  dayCount: number;
  startDay: number;
  endDay: number;
  startPage: number;
  endPage: number;
  accent: 'blue' | 'amber' | 'purple' | 'green' | 'orange';
  summary: string;
  firstActivityId: string;
}

export interface LearningHubItem {
  id: LearningCategoryId | 'achievements';
  title: string;
  subtitle: string;
  monthId?: number;
  firstActivityId?: string;
  accent: 'blue' | 'amber' | 'purple' | 'green' | 'orange';
  ageRange: string;
}

export interface SavedDrawing {
  id: string;
  activityId: string;
  title: string;
  dataUrl: string;
  savedAt: string;
}

export interface ChildProgressData {
  completedActivityIds: string[];
  bookmarkedActivityIds: string[];
  recentActivityIds: string[];
  lastOpenedActivityId: string | null;
  starsEarned: number;
  correctAnswers: number;
  savedDrawings: SavedDrawing[];
  activityDates: string[];
  claimedStickerIds: string[];
  dailyTimeSpentSecondsByDate: Record<string, number>;
}
