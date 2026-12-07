import type { CustomActivityOverride } from '../data/ebook/customActivityStore';
import type { AgeGroup, InteractiveEngineType } from '../types/app';

export interface ParsedEbookImportResult {
  fileName: string;
  format: 'pdf' | 'json' | 'text';
  totalPagesRead: number;
  matchedCount: number;
  overrides: Record<string, Omit<CustomActivityOverride, 'updatedAt'>>;
  previewItems: Array<{
    activityId: string;
    dayNumber: number;
    title: string;
    instructions: string;
  }>;
}

const VALID_ENGINES = new Set<InteractiveEngineType>([
  'solve-answer',
  'match-pairs',
  'drawing-colouring',
  'marking-writing',
  'puzzle-brain',
  'alphabet-lab',
  'numbers-lab',
  'science-lab',
  'story-audio',
  'craft-guide',
]);

function toDayId(dayNumber: number): string {
  const clamped = Math.max(1, Math.min(365, Math.floor(dayNumber)));
  return `day-${String(clamped).padStart(3, '0')}`;
}

function parseAgeGroup(raw?: string): Exclude<AgeGroup, 'all'> | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim();
  if (cleaned === '3-5' || cleaned === '6-8' || cleaned === '9-12') return cleaned;
  return undefined;
}

function parseBlockIntoOverride(
  rawText: string,
  fallbackDayNumber: number,
  sourceLabel: string
): { dayNumber: number; override: Omit<CustomActivityOverride, 'updatedAt'> } | null {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  let detectedDay = fallbackDayNumber;
  let title = '';
  let example: string | undefined;
  const steps: string[] = [];
  const learningObjectives: string[] = [];
  const instructionLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect "Day 12: Title" or "Day 12 - Title" or "Page 12: Title"
    const dayHeaderMatch = line.match(/^(?:#{1,3}\s*)?(?:day|page)\s*(\d{1,3})\s*[:\-–—.]?\s*(.*)$/i);
    if (dayHeaderMatch && i <= 2) {
      const parsedNum = Number(dayHeaderMatch[1]);
      if (parsedNum >= 1 && parsedNum <= 365) {
        detectedDay = parsedNum;
      }
      const trailingTitle = dayHeaderMatch[2]?.trim();
      if (trailingTitle && !title) {
        title = trailingTitle;
      }
      continue;
    }

    if (!title && line.length >= 3 && line.length <= 120) {
      title = line.replace(/^title\s*:\s*/i, '').trim();
      continue;
    }

    const exampleMatch = line.match(/^example\s*[:\-]\s*(.+)$/i);
    if (exampleMatch) {
      example = exampleMatch[1].trim();
      continue;
    }

    const objMatch = line.match(/^(?:learning\s+)?objective[s]?\s*[:\-]\s*(.+)$/i);
    if (objMatch) {
      const parts = objMatch[1]
        .split(/[;•|]/)
        .map((s) => s.trim())
        .filter(Boolean);
      learningObjectives.push(...parts);
      continue;
    }

    const stepMatch = line.match(/^(?:step\s*\d+[:.)]?|\d+[.)]|[-•*])\s+(.+)$/i);
    if (stepMatch) {
      steps.push(stepMatch[1].trim());
      continue;
    }

    const instrClean = line.replace(/^instructions?\s*[:\-]\s*/i, '').trim();
    if (instrClean) {
      instructionLines.push(instrClean);
    }
  }

  if (!title && instructionLines.length === 0) return null;

  const finalTitle = (title || `Day ${detectedDay} Activity`).slice(0, 120);
  const finalInstructions =
    instructionLines.join(' ').slice(0, 650) ||
    (steps.length > 0 ? steps.join(' ') : finalTitle);

  return {
    dayNumber: detectedDay,
    override: {
      title: finalTitle,
      instructions: finalInstructions,
      example: example?.slice(0, 300),
      steps: steps.length > 0 ? steps.slice(0, 6) : undefined,
      learningObjectives: learningObjectives.length > 0 ? learningObjectives.slice(0, 4) : undefined,
      sourceLabel,
    },
  };
}

async function parsePdfFile(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<ParsedEbookImportResult> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const totalPages = pdf.numPages;
  const maxPagesToRead = Math.min(totalPages, 400);
  const overrides: Record<string, Omit<CustomActivityOverride, 'updatedAt'>> = {};
  const previewItems: ParsedEbookImportResult['previewItems'] = [];

  let fallbackDayCounter = 1;

  for (let pageNum = 1; pageNum <= maxPagesToRead; pageNum++) {
    onProgress?.(pageNum, maxPagesToRead);
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Reconstruct readable lines from PDF text items
    const lineBuckets: string[] = [];
    let currentLine = '';
    for (const item of textContent.items) {
      if ('str' in item) {
        const chunk = item.str;
        currentLine += chunk;
        if ('hasEOL' in item && item.hasEOL) {
          if (currentLine.trim()) lineBuckets.push(currentLine.trim());
          currentLine = '';
        } else {
          currentLine += ' ';
        }
      }
    }
    if (currentLine.trim()) lineBuckets.push(currentLine.trim());

    const pageText = lineBuckets.join('\n').trim();
    if (pageText.length < 18) {
      // Skip cover/blank/illustration-only pages cleanly
      continue;
    }

    const parsed = parseBlockIntoOverride(pageText, fallbackDayCounter, file.name);
    if (parsed && parsed.dayNumber >= 1 && parsed.dayNumber <= 365) {
      const activityId = toDayId(parsed.dayNumber);
      overrides[activityId] = parsed.override;
      if (previewItems.length < 12) {
        previewItems.push({
          activityId,
          dayNumber: parsed.dayNumber,
          title: parsed.override.title ?? `Day ${parsed.dayNumber}`,
          instructions: parsed.override.instructions ?? '',
        });
      }
      fallbackDayCounter = Math.min(365, parsed.dayNumber + 1);
    }
  }

  return {
    fileName: file.name,
    format: 'pdf',
    totalPagesRead: maxPagesToRead,
    matchedCount: Object.keys(overrides).length,
    overrides,
    previewItems,
  };
}

function parseJsonText(text: string, fileName: string): ParsedEbookImportResult {
  const parsed = JSON.parse(text) as
    | Array<Record<string, unknown>>
    | {
        activities?: Array<Record<string, unknown>>;
        overrides?: Record<string, Record<string, unknown>>;
      };

  const overrides: Record<string, Omit<CustomActivityOverride, 'updatedAt'>> = {};
  const previewItems: ParsedEbookImportResult['previewItems'] = [];

  const registerEntry = (dayNum: number, raw: Record<string, unknown>) => {
    if (!Number.isFinite(dayNum) || dayNum < 1 || dayNum > 365) return;
    const activityId = toDayId(dayNum);
    const title = typeof raw.title === 'string' ? raw.title.trim() : undefined;
    const instructions = typeof raw.instructions === 'string' ? raw.instructions.trim() : undefined;
    const example = typeof raw.example === 'string' ? raw.example.trim() : undefined;
    const steps = Array.isArray(raw.steps)
      ? raw.steps.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : undefined;
    const learningObjectives = Array.isArray(raw.learningObjectives)
      ? raw.learningObjectives.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : undefined;
    const ageGroup = typeof raw.ageGroup === 'string' ? parseAgeGroup(raw.ageGroup) : undefined;
    const interactiveType =
      typeof raw.interactiveType === 'string' &&
      VALID_ENGINES.has(raw.interactiveType as InteractiveEngineType)
        ? (raw.interactiveType as InteractiveEngineType)
        : undefined;

    if (!title && !instructions && !example && !steps && !learningObjectives) return;

    overrides[activityId] = {
      title,
      instructions,
      example,
      steps,
      learningObjectives,
      ageGroup,
      interactiveType,
      sourceLabel: fileName,
    };

    if (previewItems.length < 12) {
      previewItems.push({
        activityId,
        dayNumber: dayNum,
        title: title ?? `Day ${dayNum}`,
        instructions: instructions ?? '',
      });
    }
  };

  if (Array.isArray(parsed)) {
    parsed.forEach((item, idx) => {
      const num =
        Number(item.dayNumber ?? item.pageNumber) ||
        (typeof item.id === 'string' ? Number(item.id.replace(/\D/g, '')) : idx + 1);
      registerEntry(num, item);
    });
  } else if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.activities)) {
      parsed.activities.forEach((item, idx) => {
        const num =
          Number(item.dayNumber ?? item.pageNumber) ||
          (typeof item.id === 'string' ? Number(item.id.replace(/\D/g, '')) : idx + 1);
        registerEntry(num, item);
      });
    } else if (parsed.overrides && typeof parsed.overrides === 'object') {
      for (const [key, value] of Object.entries(parsed.overrides)) {
        const num = Number(key.replace(/\D/g, ''));
        if (value && typeof value === 'object') {
          registerEntry(num, value);
        }
      }
    }
  }

  return {
    fileName,
    format: 'json',
    totalPagesRead: Object.keys(overrides).length,
    matchedCount: Object.keys(overrides).length,
    overrides,
    previewItems,
  };
}

function parsePlainTextEbook(text: string, fileName: string): ParsedEbookImportResult {
  const blocks = text
    .split(/(?=^(?:#{1,3}\s*)?(?:day|page)\s+\d{1,3}\b)/gim)
    .map((b) => b.trim())
    .filter(Boolean);

  const overrides: Record<string, Omit<CustomActivityOverride, 'updatedAt'>> = {};
  const previewItems: ParsedEbookImportResult['previewItems'] = [];

  blocks.forEach((block, idx) => {
    const parsed = parseBlockIntoOverride(block, idx + 1, fileName);
    if (parsed && parsed.dayNumber >= 1 && parsed.dayNumber <= 365) {
      const activityId = toDayId(parsed.dayNumber);
      overrides[activityId] = parsed.override;
      if (previewItems.length < 12) {
        previewItems.push({
          activityId,
          dayNumber: parsed.dayNumber,
          title: parsed.override.title ?? `Day ${parsed.dayNumber}`,
          instructions: parsed.override.instructions ?? '',
        });
      }
    }
  });

  return {
    fileName,
    format: 'text',
    totalPagesRead: blocks.length,
    matchedCount: Object.keys(overrides).length,
    overrides,
    previewItems,
  };
}

export async function parseUploadedEbookFile(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<ParsedEbookImportResult> {
  const maxBytes = 35 * 1024 * 1024; // 35 MB client safety cap
  if (file.size > maxBytes) {
    throw new Error('File is larger than 35 MB. Please upload a smaller eBook file.');
  }

  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    return parsePdfFile(file, onProgress);
  }

  const text = await file.text();
  if (lower.endsWith('.json') || file.type === 'application/json') {
    return parseJsonText(text, file.name);
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type.startsWith('text/')) {
    return parsePlainTextEbook(text, file.name);
  }

  throw new Error('Unsupported file format. Please upload a .pdf, .json, .txt, or .md eBook file.');
}

export function createSampleEbookTemplateJson(): string {
  return JSON.stringify(
    {
      bookTitle: '365 Days of Fun – A Creative Activity Book for Kids',
      activities: [
        {
          dayNumber: 1,
          title: 'Alphabet Safari Adventure',
          ageGroup: '3-5',
          interactiveType: 'alphabet-lab',
          instructions: 'Trace the letter A, say its sound aloud, and spot three objects starting with A around you.',
          example: 'A is for Apple, Ant, and Aeroplane.',
          steps: [
            'Listen to the letter A sound.',
            'Trace uppercase A and lowercase a.',
            'Name 3 things that start with A.',
          ],
          learningObjectives: [
            'Recognize letter A shape and sound',
            'Connect phonics to everyday words',
          ],
        },
        {
          dayNumber: 32,
          title: 'Counting Rainbow Stars',
          ageGroup: '6-8',
          interactiveType: 'numbers-lab',
          instructions: 'Count groups of stars and build simple addition sums up to 20.',
          example: '5 stars + 4 stars = 9 shining stars.',
          steps: [
            'Count the first star group.',
            'Add the second group together.',
            'Check your answer in the interactive Numbers Lab.',
          ],
          learningObjectives: ['Build mental addition confidence'],
        },
      ],
    },
    null,
    2
  );
}
