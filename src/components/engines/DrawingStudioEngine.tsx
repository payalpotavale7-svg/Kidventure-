import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  PaintBucket,
  Paintbrush,
  Pencil,
  Redo2,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';

type DrawTool = 'pencil' | 'brush' | 'fill' | 'eraser';

export type ColoringTemplateId =
  | 'butterfly'
  | 'tiger'
  | 'peacock'
  | 'sunflower'
  | 'apple'
  | 'carrot'
  | 'rocket'
  | 'sailboat'
  | 'sun'
  | 'castle'
  | 'diya'
  | 'mountain'
  | 'letter'
  | 'number'
  | 'blank';

interface TemplateOption {
  id: ColoringTemplateId;
  label: string;
  category: string;
}

const COLORING_TEMPLATES: TemplateOption[] = [
  { id: 'butterfly', label: 'Butterfly', category: 'Animals' },
  { id: 'tiger', label: 'Tiger Cub', category: 'Animals' },
  { id: 'peacock', label: 'Bird / Owl', category: 'Birds' },
  { id: 'sunflower', label: 'Sunflower', category: 'Flowers' },
  { id: 'apple', label: 'Apple', category: 'Fruits' },
  { id: 'carrot', label: 'Carrot', category: 'Vegetables' },
  { id: 'rocket', label: 'Rocket', category: 'Vehicles' },
  { id: 'sailboat', label: 'Sailboat', category: 'Vehicles' },
  { id: 'sun', label: 'Smiling Sun', category: 'Cartoon' },
  { id: 'castle', label: 'Castle', category: 'Cartoon' },
  { id: 'mountain', label: 'Nature Scene', category: 'Nature' },
  { id: 'diya', label: 'Diwali Diya', category: 'Festivals' },
  { id: 'letter', label: 'Alphabet Outline', category: 'Alphabet' },
  { id: 'number', label: 'Number Outline', category: 'Numbers' },
  { id: 'blank', label: 'Blank Canvas', category: 'Free Draw' },
];

const PALETTE_COLORS = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#FACC15', // Yellow
  '#22C55E', // Green
  '#06B6D4', // Cyan
  '#2563EB', // Blue
  '#7C3AED', // Purple
  '#EC4899', // Pink
  '#92400E', // Brown
  '#FDE68A', // Peach/Cream
  '#1E293B', // Charcoal
  '#FFFFFF', // White
];

const CANVAS_W = 640;
const CANVAS_H = 420;

function hexToRgba(hex: string): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

function drawTemplateOutline(
  ctx: CanvasRenderingContext2D,
  template: ColoringTemplateId,
  customChar = 'A'
) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;

  switch (template) {
    case 'butterfly': {
      // Upper wings
      ctx.beginPath();
      ctx.ellipse(cx - 105, cy - 45, 95, 70, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 105, cy - 45, 95, 70, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      // Lower wings
      ctx.beginPath();
      ctx.ellipse(cx - 80, cy + 68, 68, 52, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 80, cy + 68, 68, 52, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      // Wing circles
      [
        [cx - 120, cy - 50, 28],
        [cx + 120, cy - 50, 28],
        [cx - 82, cy + 72, 20],
        [cx + 82, cy + 72, 20],
      ].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Body & head
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 12, 20, 96, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 92, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Antennae
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 114);
      ctx.quadraticCurveTo(cx - 38, cy - 155, cx - 54, cy - 140);
      ctx.moveTo(cx + 10, cy - 114);
      ctx.quadraticCurveTo(cx + 38, cy - 155, cx + 54, cy - 140);
      ctx.stroke();
      break;
    }
    case 'tiger': {
      // Ears
      ctx.beginPath();
      ctx.arc(cx - 95, cy - 88, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 95, cy - 88, 38, 0, Math.PI * 2);
      ctx.stroke();
      // Face
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 130, 115, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Muzzle
      ctx.beginPath();
      ctx.ellipse(cx, cy + 44, 64, 46, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Eyes
      ctx.beginPath();
      ctx.arc(cx - 46, cy - 16, 16, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy - 16, 16, 0, Math.PI * 2);
      ctx.stroke();
      // Nose
      ctx.beginPath();
      ctx.moveTo(cx - 18, cy + 20);
      ctx.lineTo(cx + 18, cy + 20);
      ctx.lineTo(cx, cy + 38);
      ctx.closePath();
      ctx.stroke();
      // Smile
      ctx.beginPath();
      ctx.arc(cx, cy + 42, 24, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Forehead stripes
      ctx.beginPath();
      ctx.moveTo(cx, cy - 112);
      ctx.lineTo(cx, cy - 72);
      ctx.moveTo(cx - 28, cy - 108);
      ctx.lineTo(cx - 18, cy - 78);
      ctx.moveTo(cx + 28, cy - 108);
      ctx.lineTo(cx + 18, cy - 78);
      ctx.stroke();
      break;
    }
    case 'peacock': {
      // Owl / bird on branch
      ctx.beginPath();
      ctx.ellipse(cx, cy + 25, 86, 108, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Wings
      ctx.beginPath();
      ctx.ellipse(cx - 88, cy + 32, 34, 72, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 88, cy + 32, 34, 72, -0.2, 0, Math.PI * 2);
      ctx.stroke();
      // Belly circle
      ctx.beginPath();
      ctx.ellipse(cx, cy + 62, 54, 52, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Big eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 34, cy - 30, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 34, cy - 30, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 34, cy - 30, 12, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy - 30, 12, 0, Math.PI * 2);
      ctx.stroke();
      // Beak
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 6);
      ctx.lineTo(cx + 14, cy - 6);
      ctx.lineTo(cx, cy + 16);
      ctx.closePath();
      ctx.stroke();
      // Branch
      ctx.beginPath();
      ctx.moveTo(90, cy + 140);
      ctx.lineTo(550, cy + 140);
      ctx.stroke();
      break;
    }
    case 'sunflower': {
      // Stem & leaves
      ctx.beginPath();
      ctx.rect(cx - 10, cy + 50, 20, 145);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 56, cy + 125, 48, 22, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 56, cy + 110, 48, 22, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      // Petals
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI * 2) / 12;
        const px = cx + Math.cos(angle) * 82;
        const py = cy - 28 + Math.sin(angle) * 82;
        ctx.beginPath();
        ctx.ellipse(px, py, 34, 18, angle, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy - 28, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'apple': {
      // Leaf
      ctx.beginPath();
      ctx.ellipse(cx + 42, cy - 122, 42, 20, -0.45, 0, Math.PI * 2);
      ctx.stroke();
      // Stem
      ctx.beginPath();
      ctx.rect(cx - 7, cy - 140, 14, 48);
      ctx.stroke();
      // Apple body
      ctx.beginPath();
      ctx.moveTo(cx, cy - 92);
      ctx.bezierCurveTo(cx + 120, cy - 135, cx + 145, cy + 40, cx + 65, cy + 122);
      ctx.bezierCurveTo(cx + 30, cy + 148, cx + 8, cy + 125, cx, cy + 118);
      ctx.bezierCurveTo(cx - 8, cy + 125, cx - 30, cy + 148, cx - 65, cy + 122);
      ctx.bezierCurveTo(cx - 145, cy + 40, cx - 120, cy - 135, cx, cy - 92);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'carrot': {
      // Leaf tops
      [-36, 0, 36].forEach((dx) => {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy - 115, 22, 48, dx * 0.01, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Carrot cone
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - 65, cy - 72);
      ctx.quadraticCurveTo(cx, cy - 95, cx + 65, cy - 72);
      ctx.lineTo(cx + 10, cy + 145);
      ctx.quadraticCurveTo(cx, cy + 160, cx - 10, cy + 145);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'rocket': {
      // Body
      ctx.beginPath();
      ctx.moveTo(cx, cy - 155);
      ctx.quadraticCurveTo(cx + 76, cy - 70, cx + 66, cy + 95);
      ctx.lineTo(cx - 66, cy + 95);
      ctx.quadraticCurveTo(cx - 76, cy - 70, cx, cy - 155);
      ctx.closePath();
      ctx.stroke();
      // Nose stripe
      ctx.beginPath();
      ctx.moveTo(cx - 46, cy - 82);
      ctx.lineTo(cx + 46, cy - 82);
      ctx.stroke();
      // Fins
      ctx.beginPath();
      ctx.moveTo(cx - 66, cy + 20);
      ctx.lineTo(cx - 125, cy + 110);
      ctx.lineTo(cx - 66, cy + 95);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 66, cy + 20);
      ctx.lineTo(cx + 125, cy + 110);
      ctx.lineTo(cx + 66, cy + 95);
      ctx.closePath();
      ctx.stroke();
      // Window
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 36, 0, Math.PI * 2);
      ctx.stroke();
      // Flame
      ctx.beginPath();
      ctx.moveTo(cx - 38, cy + 95);
      ctx.lineTo(cx, cy + 170);
      ctx.lineTo(cx + 38, cy + 95);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'sailboat': {
      // Water line
      ctx.beginPath();
      ctx.moveTo(40, cy + 115);
      ctx.lineTo(CANVAS_W - 40, cy + 115);
      ctx.stroke();
      // Hull
      ctx.beginPath();
      ctx.moveTo(cx - 155, cy + 45);
      ctx.lineTo(cx + 155, cy + 45);
      ctx.lineTo(cx + 110, cy + 115);
      ctx.lineTo(cx - 110, cy + 115);
      ctx.closePath();
      ctx.stroke();
      // Left & right sails
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 140);
      ctx.lineTo(cx - 130, cy + 32);
      ctx.lineTo(cx - 8, cy + 32);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 8, cy - 115);
      ctx.lineTo(cx + 115, cy + 32);
      ctx.lineTo(cx + 8, cy + 32);
      ctx.closePath();
      ctx.stroke();
      // Sun in corner
      ctx.beginPath();
      ctx.arc(110, 82, 34, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'sun': {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        const x1 = cx + Math.cos(a) * 102;
        const y1 = cy + Math.sin(a) * 102;
        const x2 = cx + Math.cos(a) * 160;
        const y2 = cy + Math.sin(a) * 160;
        const aLeft = a - 0.16;
        const aRight = a + 0.16;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(aLeft) * 96, cy + Math.sin(aLeft) * 96);
        ctx.lineTo(x2, y2);
        ctx.lineTo(cx + Math.cos(aRight) * 96, cy + Math.sin(aRight) * 96);
        ctx.closePath();
        ctx.stroke();
        void x1;
        void y1;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 30, cy - 16, 10, 0, Math.PI * 2);
      ctx.arc(cx + 30, cy - 16, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 12, 36, 0.2, Math.PI - 0.2);
      ctx.stroke();
      break;
    }
    case 'castle': {
      // Main wall
      ctx.strokeRect(cx - 110, cy - 10, 220, 150);
      // Left & right towers
      ctx.strokeRect(cx - 175, cy - 70, 65, 210);
      ctx.strokeRect(cx + 110, cy - 70, 65, 210);
      // Center tower
      ctx.strokeRect(cx - 42, cy - 105, 84, 95);
      // Cone roofs
      [
        [cx - 142.5, cy - 70, 42, 65],
        [cx + 142.5, cy - 70, 42, 65],
        [cx, cy - 105, 50, 72],
      ].forEach(([tx, ty, halfW, h]) => {
        ctx.beginPath();
        ctx.moveTo(tx - halfW, ty);
        ctx.lineTo(tx, ty - h);
        ctx.lineTo(tx + halfW, ty);
        ctx.closePath();
        ctx.stroke();
      });
      // Gate arch
      ctx.beginPath();
      ctx.moveTo(cx - 36, cy + 140);
      ctx.lineTo(cx - 36, cy + 68);
      ctx.arc(cx, cy + 68, 36, Math.PI, 0);
      ctx.lineTo(cx + 36, cy + 140);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'mountain': {
      // Horizon
      ctx.beginPath();
      ctx.moveTo(20, cy + 105);
      ctx.lineTo(CANVAS_W - 20, cy + 105);
      ctx.stroke();
      // Left mountain
      ctx.beginPath();
      ctx.moveTo(40, cy + 105);
      ctx.lineTo(205, cy - 95);
      ctx.lineTo(370, cy + 105);
      ctx.closePath();
      ctx.stroke();
      // Right mountain
      ctx.beginPath();
      ctx.moveTo(270, cy + 105);
      ctx.lineTo(445, cy - 120);
      ctx.lineTo(600, cy + 105);
      ctx.closePath();
      ctx.stroke();
      // Rising sun
      ctx.beginPath();
      ctx.arc(320, cy - 95, 44, 0, Math.PI * 2);
      ctx.stroke();
      // Tree
      ctx.strokeRect(92, cy + 60, 20, 45);
      ctx.beginPath();
      ctx.arc(102, cy + 36, 34, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'diya': {
      // Clay lamp bowl
      ctx.beginPath();
      ctx.moveTo(cx - 150, cy + 20);
      ctx.quadraticCurveTo(cx, cy + 62, cx + 150, cy + 20);
      ctx.quadraticCurveTo(cx + 115, cy + 140, cx, cy + 140);
      ctx.quadraticCurveTo(cx - 115, cy + 140, cx - 150, cy + 20);
      ctx.closePath();
      ctx.stroke();
      // Decorative stripe band
      ctx.beginPath();
      ctx.moveTo(cx - 122, cy + 72);
      ctx.quadraticCurveTo(cx, cy + 106, cx + 122, cy + 72);
      ctx.stroke();
      // Outer flame
      ctx.beginPath();
      ctx.moveTo(cx, cy - 145);
      ctx.quadraticCurveTo(cx + 68, cy - 42, cx, cy + 28);
      ctx.quadraticCurveTo(cx - 68, cy - 42, cx, cy - 145);
      ctx.closePath();
      ctx.stroke();
      // Inner flame
      ctx.beginPath();
      ctx.moveTo(cx, cy - 86);
      ctx.quadraticCurveTo(cx + 30, cy - 28, cx, cy + 16);
      ctx.quadraticCurveTo(cx - 30, cy - 28, cx, cy - 86);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'letter':
    case 'number': {
      ctx.font = '900 290px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeText(customChar, cx, cy + 14);
      break;
    }
    case 'blank':
    default:
      break;
  }

  ctx.restore();
}

interface DrawingStudioEngineProps {
  initialTemplate?: ColoringTemplateId;
  customChar?: string;
  activityTitle: string;
  onSaveDrawing: (dataUrl: string, title: string) => void;
  onComplete: () => void;
}

export const DrawingStudioEngine: React.FC<DrawingStudioEngineProps> = ({
  initialTemplate = 'butterfly',
  customChar = 'A',
  activityTitle,
  onSaveDrawing,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [template, setTemplate] = useState<ColoringTemplateId>(initialTemplate);
  const [tool, setTool] = useState<DrawTool>('fill');
  const [color, setColor] = useState<string>('#2563EB');
  const [thickness, setThickness] = useState<number>(10);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [savedNotice, setSavedNotice] = useState<string>('');
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const pushSnapshot = useCallback((ctx: CanvasRenderingContext2D) => {
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    setHistory((prev) => {
      const sliced = prev.slice(0, Math.max(0, historyIndex + 1));
      const next = [...sliced, snap].slice(-20);
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex]);

  const resetCanvasWithTemplate = useCallback(
    (nextTemplate: ColoringTemplateId) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      drawTemplateOutline(ctx, nextTemplate, customChar);
      const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      setHistory([snap]);
      setHistoryIndex(0);
      setSavedNotice('');
    },
    [customChar]
  );

  useEffect(() => {
    setTemplate(initialTemplate);
    resetCanvasWithTemplate(initialTemplate);
  }, [initialTemplate, customChar, resetCanvasWithTemplate]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - rect.left) / rect.width) * CANVAS_W),
      y: Math.floor(((e.clientY - rect.top) / rect.height) * CANVAS_H),
    };
  };

  const runFloodFill = (startX: number, startY: number, fillHex: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const img = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = img.data;
    const sx = Math.max(0, Math.min(CANVAS_W - 1, startX));
    const sy = Math.max(0, Math.min(CANVAS_H - 1, startY));
    const startIdx = (sy * CANVAS_W + sx) * 4;

    const targetR = data[startIdx];
    const targetG = data[startIdx + 1];
    const targetB = data[startIdx + 2];

    // Prevent filling dark black outline strokes
    if (targetR < 55 && targetG < 55 && targetB < 65) return;

    const [fillR, fillG, fillB, fillA] = hexToRgba(fillHex);
    if (
      Math.abs(targetR - fillR) < 8 &&
      Math.abs(targetG - fillG) < 8 &&
      Math.abs(targetB - fillB) < 8
    ) {
      return;
    }

    const tolerance = 48;
    const matchesTarget = (idx: number) =>
      Math.abs(data[idx] - targetR) <= tolerance &&
      Math.abs(data[idx + 1] - targetG) <= tolerance &&
      Math.abs(data[idx + 2] - targetB) <= tolerance;

    const visited = new Uint8Array(CANVAS_W * CANVAS_H);
    const stack: number[] = [sx, sy];

    while (stack.length > 0) {
      const y = stack.pop()!;
      const x = stack.pop()!;
      const pos = y * CANVAS_W + x;
      if (visited[pos]) continue;
      const idx = pos * 4;
      if (!matchesTarget(idx)) continue;

      visited[pos] = 1;
      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = fillA;

      if (x > 0) stack.push(x - 1, y);
      if (x < CANVAS_W - 1) stack.push(x + 1, y);
      if (y > 0) stack.push(x, y - 1);
      if (y < CANVAS_H - 1) stack.push(x, y + 1);
    }

    ctx.putImageData(img, 0, 0);
    pushSnapshot(ctx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    if (tool === 'fill') {
      runFloodFill(pt.x, pt.y, color);
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    isDrawingRef.current = true;
    lastPointRef.current = pt;

    ctx.save();
    ctx.beginPath();
    ctx.arc(
      pt.x,
      pt.y,
      (tool === 'pencil' ? Math.max(2, thickness * 0.45) : thickness) / 2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.fill();
    ctx.restore();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = tool === 'pencil' ? Math.max(2, thickness * 0.45) : thickness;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      pushSnapshot(ctx);
    }
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (ctx && history[nextIdx]) {
      ctx.putImageData(history[nextIdx], 0, 0);
      setHistoryIndex(nextIdx);
    }
  };

  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (ctx && history[nextIdx]) {
      ctx.putImageData(history[nextIdx], 0, 0);
      setHistoryIndex(nextIdx);
    }
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Save compact thumbnail for Drawing Gallery storage
    const thumb = document.createElement('canvas');
    thumb.width = 320;
    thumb.height = 210;
    const tCtx = thumb.getContext('2d');
    if (tCtx) {
      tCtx.drawImage(canvas, 0, 0, thumb.width, thumb.height);
      const dataUrl = thumb.toDataURL('image/jpeg', 0.78);
      onSaveDrawing(dataUrl, activityTitle);
      onComplete();
      setSavedNotice('Saved to My Drawing Gallery (+3 Stars earned!)');
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${activityTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Template Picker Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <label htmlFor="coloring-template-select" className="text-xs font-bold text-slate-600 whitespace-nowrap">
            Colouring Picture:
          </label>
          <select
            id="coloring-template-select"
            value={template}
            onChange={(e) => {
              const next = e.target.value as ColoringTemplateId;
              setTemplate(next);
              resetCanvasWithTemplate(next);
            }}
            className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            {COLORING_TEMPLATES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.category}: {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            aria-label="Undo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            aria-label="Redo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => resetCanvasWithTemplate(template)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Tool Controls + Thickness */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Drawing tools">
          {(
            [
              { id: 'fill', label: 'Fill Bucket', icon: PaintBucket },
              { id: 'brush', label: 'Paintbrush', icon: Paintbrush },
              { id: 'pencil', label: 'Pencil', icon: Pencil },
              { id: 'eraser', label: 'Eraser', icon: Eraser },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 min-w-[165px]">
          <label htmlFor="brush-thickness" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
            Size: <span className="font-mono tabular-nums">{thickness}px</span>
          </label>
          <input
            id="brush-thickness"
            type="range"
            min={4}
            max={34}
            value={thickness}
            onChange={(e) => setThickness(Number(e.target.value))}
            className="w-24 accent-blue-600"
          />
        </div>
      </div>

      {/* Interactive Canvas */}
      <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-2xs">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block w-full h-auto touch-none cursor-crosshair"
        />
      </div>

      {/* Colour Palette */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Colour palette">
          {PALETTE_COLORS.map((swatch) => {
            const selected = color === swatch && tool !== 'eraser';
            return (
              <button
                key={swatch}
                type="button"
                onClick={() => {
                  setColor(swatch);
                  if (tool === 'eraser') setTool('brush');
                }}
                aria-label={`Select colour ${swatch}`}
                className={`h-9 w-9 rounded-full border-2 transition-transform ${
                  selected ? 'scale-110 border-slate-900 ring-2 ring-blue-300' : 'border-slate-300'
                }`}
                style={{ backgroundColor: swatch }}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            Save Drawing
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
        </div>
      </div>

      {savedNotice && (
        <p
          role="status"
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" />
          {savedNotice}
        </p>
      )}
    </div>
  );
};
