import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Eraser,
  Highlighter,
  PenLine,
  Trash2,
  Underline,
  X,
} from 'lucide-react';

type MarkTool = 'trace' | 'highlighter' | 'circle' | 'underline' | 'tick' | 'cross' | 'eraser';

interface MarkingWritingEngineProps {
  guideText?: string;
  sampleSentence?: string;
  onComplete: () => void;
}

const PAD_W = 600;
const PAD_H = 300;

export const MarkingWritingEngine: React.FC<MarkingWritingEngineProps> = ({
  guideText = 'A a',
  sampleSentence = 'Tigo the Tiger loves to play, learn, create, and explore every day!',
  onComplete,
}) => {
  const [mode, setMode] = useState<'tracing' | 'marking'>('tracing');
  const [tool, setTool] = useState<MarkTool>('trace');
  const [customGuide, setCustomGuide] = useState(guideText);
  const [strokeCount, setStrokeCount] = useState(0);
  const [doneNotice, setDoneNotice] = useState(false);

  // Interactive word marking state
  const words = sampleSentence.split(' ');
  const [wordMarks, setWordMarks] = useState<Record<number, 'highlight' | 'circle' | 'underline' | 'tick' | 'cross'>>({});

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const drawGuidePaper = (ctx: CanvasRenderingContext2D, text: string) => {
    ctx.clearRect(0, 0, PAD_W, PAD_H);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PAD_W, PAD_H);

    // Classic ruled handwriting guidelines
    ctx.save();
    ctx.strokeStyle = '#BFDBFE';
    ctx.lineWidth = 2;
    [65, 225].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(PAD_W - 24, y);
      ctx.stroke();
    });
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = '#93C5FD';
    ctx.beginPath();
    ctx.moveTo(24, 145);
    ctx.lineTo(PAD_W - 24, 145);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dotted ghost letter/number stencil to trace over
    ctx.font = '800 156px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E2E8F0';
    ctx.fillText(text, PAD_W / 2, 152);
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.strokeText(text, PAD_W / 2, 152);
    ctx.restore();
  };

  useEffect(() => {
    setCustomGuide(guideText);
  }, [guideText]);

  useEffect(() => {
    if (mode !== 'tracing') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      drawGuidePaper(ctx, customGuide);
    }
  }, [customGuide, mode]);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PAD_W,
      y: ((e.clientY - rect.top) / rect.height) * PAD_H,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPt(e);

    if (tool === 'tick' || tool === 'cross') {
      ctx.save();
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tool === 'tick' ? '#16A34A' : '#DC2626';
      ctx.fillText(tool === 'tick' ? '✓' : '✗', pt.x, pt.y);
      ctx.restore();
      setStrokeCount((c) => c + 1);
      return;
    }

    drawingRef.current = true;
    lastPtRef.current = pt;
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const pt = getPt(e);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 22;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
      ctx.lineWidth = 24;
    } else {
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 10;
    }
    ctx.stroke();
    ctx.restore();

    lastPtRef.current = pt;
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    setStrokeCount((c) => c + 1);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      drawGuidePaper(ctx, customGuide);
      setStrokeCount(0);
    }
  };

  const handleWordClick = (idx: number) => {
    setWordMarks((prev) => {
      const next = { ...prev };
      if (tool === 'eraser') {
        delete next[idx];
        return next;
      }
      const markType: 'highlight' | 'circle' | 'underline' | 'tick' | 'cross' =
        tool === 'circle'
          ? 'circle'
          : tool === 'underline'
            ? 'underline'
            : tool === 'tick'
              ? 'tick'
              : tool === 'cross'
                ? 'cross'
                : 'highlight';
      if (next[idx] === markType) {
        delete next[idx];
      } else {
        next[idx] = markType;
      }
      return next;
    });
  };

  const handleFinishPractice = () => {
    setDoneNotice(true);
    onComplete();
  };

  return (
    <div className="space-y-4">
      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tracing'}
            onClick={() => {
              setMode('tracing');
              setTool('trace');
            }}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'tracing' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
            }`}
          >
            Tracing & Handwriting
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'marking'}
            onClick={() => {
              setMode('marking');
              setTool('highlighter');
            }}
            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'marking' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
            }`}
          >
            Mark Words & Answers
          </button>
        </div>

        {mode === 'tracing' && (
          <div className="flex items-center gap-1.5">
            {['A a', 'B b', '1 2 3', '4 5 6', '7 8 9'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCustomGuide(preset)}
                className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-bold whitespace-nowrap ${
                  customGuide === preset
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tools */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'tracing' && (
            <button
              type="button"
              onClick={() => setTool('trace')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                tool === 'trace' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Trace Pen
            </button>
          )}
          <button
            type="button"
            onClick={() => setTool('highlighter')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'highlighter' ? 'bg-amber-400 text-slate-900' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Highlighter className="h-3.5 w-3.5" />
            Highlight
          </button>
          {mode === 'marking' && (
            <>
              <button
                type="button"
                onClick={() => setTool('circle')}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  tool === 'circle' ? 'bg-purple-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <Circle className="h-3.5 w-3.5" />
                Circle
              </button>
              <button
                type="button"
                onClick={() => setTool('underline')}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  tool === 'underline' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <Underline className="h-3.5 w-3.5" />
                Underline
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setTool('tick')}
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'tick' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            Tick
          </button>
          <button
            type="button"
            onClick={() => setTool('cross')}
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'cross' ? 'bg-red-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <X className="h-3.5 w-3.5" />
            Cross
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
              tool === 'eraser' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Erase
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (mode === 'tracing') handleClear();
            else setWordMarks({});
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {mode === 'tracing' ? (
        <div className="overflow-hidden rounded-2xl border-2 border-blue-100 bg-white">
          <canvas
            ref={canvasRef}
            width={PAD_W}
            height={PAD_H}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="block w-full h-auto touch-none cursor-crosshair"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-blue-100 bg-white p-6 space-y-3">
          <p className="text-xs font-semibold text-slate-500">
            Tap any word below to highlight, circle, underline, tick, or erase your mark:
          </p>
          <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-semibold text-slate-800 leading-loose">
            {words.map((word, idx) => {
              const mark = wordMarks[idx];
              const cls =
                mark === 'highlight'
                  ? 'bg-amber-200/80 px-1.5 rounded-md'
                  : mark === 'circle'
                    ? 'border-2 border-purple-600 rounded-full px-2.5'
                    : mark === 'underline'
                      ? 'underline decoration-blue-600 decoration-4 underline-offset-4'
                      : mark === 'tick'
                        ? 'text-emerald-700'
                        : mark === 'cross'
                          ? 'line-through text-red-600'
                          : 'hover:bg-slate-100 px-1 rounded-md';

              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => handleWordClick(idx)}
                  className={`transition-colors py-0.5 ${cls}`}
                >
                  {word}
                  {mark === 'tick' && <span className="ml-1 text-emerald-600">✓</span>}
                  {mark === 'cross' && <span className="ml-1 text-red-600">✗</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {mode === 'tracing'
            ? `Strokes traced: ${strokeCount}`
            : `Words marked: ${Object.keys(wordMarks).length}`}
        </span>
        <button
          type="button"
          onClick={handleFinishPractice}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
        >
          <CheckCircle2 className="h-4 w-4" />
          {doneNotice ? 'Practice Saved (+3 Stars)' : 'I Finished Tracing & Marking'}
        </button>
      </div>
    </div>
  );
};
