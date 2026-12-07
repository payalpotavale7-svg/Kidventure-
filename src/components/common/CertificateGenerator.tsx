import React, { useState } from 'react';
import { Award, Download, Sparkles } from 'lucide-react';
import { getExplorerLevel, type StreakInfo } from '../../data/gamification';
import type { ChildProfile, ChildProgressData } from '../../types/app';

interface CertificateGeneratorProps {
  activeChild: ChildProfile | null;
  progress: ChildProgressData;
  streak: StreakInfo;
}

const CERTIFICATE_THEMES = [
  {
    id: 'explorer',
    title: 'Certificate of Learning Adventure',
    subtitle: 'For curiosity, creativity, and joyful daily learning!',
    border: '#2563EB',
    accent: '#F59E0B',
  },
  {
    id: 'artist',
    title: 'Young Creative Artist Award',
    subtitle: 'For colourful imagination in the Drawing & Colouring Studio!',
    border: '#EA580C',
    accent: '#EC4899',
  },
  {
    id: 'scientist',
    title: 'Junior Science & Logic Star',
    subtitle: 'For brilliant experiments, puzzles, and problem solving!',
    border: '#059669',
    accent: '#2563EB',
  },
] as const;

export const CertificateGenerator: React.FC<CertificateGeneratorProps> = ({
  activeChild,
  progress,
  streak,
}) => {
  const [themeId, setThemeId] = useState<(typeof CERTIFICATE_THEMES)[number]['id']>('explorer');
  const [downloadedNotice, setDownloadedNotice] = useState('');

  const theme =
    CERTIFICATE_THEMES.find((item) => item.id === themeId) ?? CERTIFICATE_THEMES[0];
  const level = getExplorerLevel(progress.starsEarned);
  const childName = activeChild?.nickname || 'Explorer';
  const todayLabel = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadCertificate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 850;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Soft pastel cream background
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 1200, 850);

    // Outer & inner decorative borders
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 18;
    ctx.strokeRect(36, 36, 1128, 778);

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(60, 60, 1080, 730);

    // Top rainbow bar
    const rainbow = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#2563EB', '#7C3AED'];
    rainbow.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(140 + i * 153, 88, 153, 12);
    });

    // App Title
    ctx.fillStyle = theme.border;
    ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KIDVENTURE · 365 DAYS OF FUN', 600, 155);

    // Certificate Heading
    ctx.fillStyle = '#0F172A';
    ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
    ctx.fillText(theme.title, 600, 240);

    // Proudly presented to
    ctx.fillStyle = '#475569';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Proudly presented to', 600, 310);

    // Child's Name
    ctx.fillStyle = theme.border;
    ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
    ctx.fillText(childName, 600, 405);

    // Underline
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(310, 428);
    ctx.lineTo(890, 428);
    ctx.stroke();

    // Subtitle & Explorer Rank
    ctx.fillStyle = '#334155';
    ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(theme.subtitle, 600, 485);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Explorer Rank: Level ${level.level} · ${level.title}`,
      600,
      540
    );

    // Real Achievement Summary Box
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(190, 580, 820, 96);
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${progress.starsEarned} Stars Earned   •   ${progress.completedActivityIds.length} Days Completed   •   ${streak.longestStreak}-Day Best Streak`,
      600,
      637
    );

    // Footer Date & Mascot Sign-off
    ctx.fillStyle = '#64748B';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Awarded: ${todayLabel}`, 110, 745);

    ctx.textAlign = 'right';
    ctx.fillText('Signed: Tigo the Tiger, Aarav & Maya', 1090, 745);

    const link = document.createElement('a');
    link.download = `certificate-${childName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${theme.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setDownloadedNotice(`Certificate downloaded for ${childName}!`);
  };

  return (
    <section className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-sky-50/50 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-amber-700 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Printable Keepsake
          </p>
          <h2 className="font-display text-xl font-extrabold text-slate-900 mt-0.5">
            Achievement Certificate Studio
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CERTIFICATE_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setThemeId(item.id);
                setDownloadedNotice('');
              }}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-bold transition-colors ${
                themeId === item.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.id === 'explorer'
                ? 'Adventure'
                : item.id === 'artist'
                  ? 'Creative Artist'
                  : 'Science Star'}
            </button>
          ))}
        </div>
      </div>

      {/* Live Certificate Preview Card */}
      <div
        className="rounded-2xl bg-[#FFFDF7] p-6 sm:p-8 text-center space-y-3 border-4 shadow-xs"
        style={{ borderColor: theme.border }}
      >
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 mx-auto">
          <Award className="h-6 w-6" />
        </div>
        <p className="font-mono text-[11px] font-bold tracking-wider uppercase text-slate-500">
          Kidventure · 365 Days of Fun
        </p>
        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
          {theme.title}
        </h3>
        <p className="text-xs text-slate-500">Proudly presented to</p>
        <p
          className="font-display text-3xl sm:text-4xl font-extrabold"
          style={{ color: theme.border }}
        >
          {childName}
        </p>
        <p className="text-sm text-slate-600 max-w-md mx-auto">{theme.subtitle}</p>
        <p className="text-xs font-bold text-slate-700 pt-1 tabular-nums">
          Level {level.level} {level.title} · {progress.starsEarned} Stars ·{' '}
          {progress.completedActivityIds.length} Days Completed
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          High-resolution PNG (1200×850) ready to print or share with family.
        </span>
        <button
          type="button"
          onClick={handleDownloadCertificate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          Download Certificate PNG
        </button>
      </div>

      {downloadedNotice && (
        <p role="status" className="text-xs font-bold text-emerald-700">
          ✓ {downloadedNotice}
        </p>
      )}
    </section>
  );
};
