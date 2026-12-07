import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { EbookActivity } from '../../types/app';

interface ScienceLabEngineProps {
  activity: EbookActivity;
  onComplete: () => void;
}

type SimTheme = 'water' | 'plant' | 'magnet' | 'light' | 'fizz';

function detectSimTheme(activity: EbookActivity): SimTheme {
  const hay = `${activity.title} ${activity.instructions} ${activity.keywords.join(' ')}`.toLowerCase();
  if (/float|sink|water|ice|rain|density|ocean|river/.test(hay)) return 'water';
  if (/plant|seed|leaf|tree|flower|sprout|garden|soil|nature|earth/.test(hay)) return 'plant';
  if (/magnet|metal|iron|compass|force|gravity|pull/.test(hay)) return 'magnet';
  if (/rainbow|light|shadow|sun|prism|mirror|star|space|moon/.test(hay)) return 'light';
  return 'fizz';
}

export const ScienceLabEngine: React.FC<ScienceLabEngineProps> = ({ activity, onComplete }) => {
  const materials =
    activity.materials && activity.materials.length > 0
      ? activity.materials
      : ['Clear cup or bowl', 'Notebook & pencil', 'Safe household test items', 'Adult helper nearby'];

  const theme = detectSimTheme(activity);

  const [checkedMaterials, setCheckedMaterials] = useState<string[]>([]);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [simStep, setSimStep] = useState<number>(0); // 0 = ready, 1 = observing, 2 = explained

  useEffect(() => {
    setCheckedMaterials([]);
    setPrediction(null);
    setSimStep(0);
  }, [activity.id]);

  const toggleMaterial = (item: string) => {
    setCheckedMaterials((prev) =>
      prev.includes(item) ? prev.filter((m) => m !== item) : [...prev, item]
    );
  };

  const handleRunSimulation = () => {
    setSimStep(1);
  };

  const handleCompleteObservation = () => {
    setSimStep(2);
    onComplete();
  };

  const predictionOptions =
    theme === 'water'
      ? ['Heavy rock sinks & cork floats', 'Both float on top', 'Both sink right away']
      : theme === 'plant'
        ? ['Sunlight & water help it sprout tall', 'It grows faster in total darkness', 'Water does not matter']
        : theme === 'magnet'
          ? ['Metal clips stick, wooden blocks do not', 'Everything sticks to the magnet', 'Nothing moves at all']
          : theme === 'light'
            ? ['White light splits into bright rainbow colours', 'Light turns completely dark', 'Light disappears']
            : ['Mixing safely creates fizzy gas bubbles!', 'Nothing changes inside the cup', 'The cup freezes solid'];

  const renderVisualLab = () => {
    const active = simStep >= 1;
    return (
      <svg
        viewBox="0 0 360 175"
        className="w-full max-w-md mx-auto rounded-2xl border border-emerald-200 bg-sky-50"
        role="img"
        aria-label="Interactive science observation diagram"
      >
        {theme === 'water' && (
          <>
            <rect x="75" y="45" width="210" height="105" rx="14" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
            <rect x="78" y="82" width="204" height="65" rx="10" fill="#7DD3FC" opacity="0.7" />
            {/* Cork / Wooden boat */}
            <rect
              x="118"
              y={active ? 72 : 24}
              width="42"
              height="20"
              rx="6"
              fill="#D97706"
              className="transition-all duration-700"
            />
            <text x="139" y={active ? 64 : 18} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
              Cork
            </text>
            {/* Stone */}
            <circle
              cx="225"
              cy={active ? 130 : 32}
              r="14"
              fill="#475569"
              className="transition-all duration-700"
            />
            <text x="225" y={active ? 110 : 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
              Pebble
            </text>
          </>
        )}

        {theme === 'plant' && (
          <>
            <circle cx="58" cy="40" r="22" fill="#FACC15" />
            <rect x="135" y="112" width="90" height="45" rx="8" fill="#B45309" />
            <rect x="128" y="102" width="104" height="14" rx="5" fill="#92400E" />
            {/* Stem grows when active */}
            <rect
              x="176"
              y={active ? 44 : 92}
              width="8"
              height={active ? 60 : 12}
              rx="4"
              fill="#16A34A"
              className="transition-all duration-700"
            />
            {active && (
              <>
                <ellipse cx="160" cy="70" rx="16" ry="8" transform="rotate(-25 160 70)" fill="#22C55E" />
                <ellipse cx="200" cy="64" rx="16" ry="8" transform="rotate(25 200 64)" fill="#22C55E" />
                <circle cx="180" cy="36" r="14" fill="#F472B6" />
                <circle cx="180" cy="36" r="6" fill="#FACC15" />
              </>
            )}
          </>
        )}

        {theme === 'magnet' && (
          <>
            {/* Horseshoe Magnet */}
            <path d="M80 55 L135 55 L135 75 L100 75 L100 105 L135 105 L135 125 L80 125 Z" fill="#EF4444" />
            <rect x="122" y="55" width="15" height="20" fill="#CBD5E1" />
            <rect x="122" y="105" width="15" height="20" fill="#CBD5E1" />
            {/* Paperclip moves toward magnet */}
            <circle
              cx={active ? 150 : 245}
              cy="66"
              r="11"
              fill="#64748B"
              className="transition-all duration-700"
            />
            <text x={active ? 150 : 245} y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
              Metal Clip
            </text>
            {/* Wood stays still */}
            <rect x="234" y="104" width="28" height="22" rx="4" fill="#D97706" />
            <text x="248" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A">
              Wood Block
            </text>
          </>
        )}

        {theme === 'light' && (
          <>
            <line x1="25" y1="95" x2="152" y2="95" stroke="#FACC15" strokeWidth="6" />
            <polygon points="180,35 135,140 225,140" fill="#E0F2FE" stroke="#2563EB" strokeWidth="3" />
            {active && (
              <>
                <line x1="205" y1="84" x2="338" y2="48" stroke="#EF4444" strokeWidth="5" />
                <line x1="208" y1="91" x2="338" y2="70" stroke="#F97316" strokeWidth="5" />
                <line x1="210" y1="98" x2="338" y2="92" stroke="#FACC15" strokeWidth="5" />
                <line x1="212" y1="105" x2="338" y2="114" stroke="#22C55E" strokeWidth="5" />
                <line x1="215" y1="112" x2="338" y2="136" stroke="#2563EB" strokeWidth="5" />
              </>
            )}
          </>
        )}

        {theme === 'fizz' && (
          <>
            <path d="M135 52 L225 52 L212 148 L148 148 Z" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3" />
            <path d="M142 96 L218 96 L211 145 L149 145 Z" fill={active ? '#A7F3D0' : '#BFDBFE'} />
            {active && (
              <>
                <circle cx="164" cy="76" r="9" fill="#34D399" opacity="0.8" />
                <circle cx="184" cy="56" r="12" fill="#60A5FA" opacity="0.8" />
                <circle cx="202" cy="74" r="8" fill="#FBBF24" opacity="0.85" />
                <circle cx="176" cy="34" r="7" fill="#34D399" opacity="0.7" />
              </>
            )}
          </>
        )}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      {/* Safety Warning Banner */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium text-amber-900">
          <strong className="font-bold">Safety First:</strong>{' '}
          {activity.safetyNote ??
            'Always keep liquids away from devices, wash hands after exploring, and invite an adult helper for hands-on experiments.'}
        </p>
      </div>

      {/* Materials Checklist */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
            <FlaskConical className="h-4 w-4 text-emerald-600" />
            Materials Checklist (Tap items you have ready)
          </p>
          <span className="text-xs font-bold text-emerald-700 tabular-nums">
            {checkedMaterials.length} / {materials.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {materials.map((item) => {
            const checked = checkedMaterials.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleMaterial(item)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  checked
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}
                />
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive 3-Stage Experiment Simulator */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-bold text-emerald-700">Step 1 · Make a Scientific Prediction</p>
          <div className="grid sm:grid-cols-3 gap-2">
            {predictionOptions.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPrediction(opt)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                  prediction === opt
                    ? 'border-blue-600 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-blue-700">Step 2 · Interactive Lab Observation</p>
            <div className="flex items-center gap-2">
              {simStep === 0 ? (
                <button
                  type="button"
                  onClick={handleRunSimulation}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Experiment
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSimStep(0)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Lab
                </button>
              )}
            </div>
          </div>

          {renderVisualLab()}
        </div>

        {simStep >= 1 && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-2.5">
            <p className="text-xs font-bold text-blue-800 inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-blue-600" />
              Step 3 · What Happened &amp; Why
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activity.checkIn.explanation}
            </p>
            {simStep < 2 ? (
              <button
                type="button"
                onClick={handleCompleteObservation}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Log My Discovery (+3 Stars)
              </button>
            ) : (
              <p className="text-xs font-bold text-emerald-700">
                ✓ Discovery logged in your Explorer Journal (+3 Stars earned!)
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
