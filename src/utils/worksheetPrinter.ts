import type { EbookActivity } from '../types/app';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount += 1;
      if (lineCount >= maxLines - 1) {
        break;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function downloadActivityWorksheetPng(activity: EbookActivity): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Crisp printable white page
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1200, 1600);

  // Outer playful printable border
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(36, 36, 1128, 1528, 28);
  ctx.stroke();

  // Header band
  ctx.fillStyle = '#EFF6FF';
  ctx.beginPath();
  ctx.roundRect(56, 56, 1088, 176, 20);
  ctx.fill();

  ctx.fillStyle = '#1D4ED8';
  ctx.font = '800 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `365 DAYS OF FUN · ${activity.monthName.toUpperCase()} · DAY ${activity.dayNumber} · PAGE ${activity.pageNumber}`,
    88,
    100
  );

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 38px system-ui, -apple-system, sans-serif';
  wrapCanvasText(ctx, `${activity.images.sceneEmoji}  ${activity.title}`, 88, 152, 1020, 44, 2);

  // Name / Date strip for child to write on paper
  ctx.fillStyle = '#334155';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('Name: ____________________________________', 88, 276);
  ctx.fillText('Date: ______________________', 770, 276);
  ctx.fillStyle = '#64748B';
  ctx.font = '600 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `Age Group: ${activity.ageGroup} Years   ·   Category: ${activity.categoryLabel}`,
    88,
    308
  );

  // Instructions block
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 332, 1056, 210, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1D4ED8';
  ctx.font = '800 17px system-ui, -apple-system, sans-serif';
  ctx.fillText('ACTIVITY INSTRUCTIONS', 98, 368);

  ctx.fillStyle = '#1E293B';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  let nextY = wrapCanvasText(ctx, activity.instructions, 98, 404, 1004, 30, 3);

  ctx.fillStyle = '#475569';
  ctx.font = '600 17px system-ui, -apple-system, sans-serif';
  wrapCanvasText(ctx, `Example: ${activity.example}`, 98, Math.min(nextY + 12, 496), 1004, 24, 2);

  // Step-by-Step Checklist
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('STEP-BY-STEP CHECKLIST', 88, 592);

  let stepY = 634;
  activity.steps.slice(0, 4).forEach((step) => {
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(88, stepY - 20, 24, 24, 6);
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    stepY = wrapCanvasText(ctx, step, 128, stepY, 980, 26, 2) + 12;
  });

  // Spacious Creative Workbox (Draw / Write / Solve on paper)
  const boxTop = Math.max(stepY + 18, 820);
  const boxHeight = 1410 - boxTop;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.roundRect(72, boxTop, 1056, boxHeight, 20);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('YOUR CREATIVE WORKSPACE (DRAW, TRACE, OR WRITE YOUR ANSWER HERE)', 98, boxTop + 36);

  // Gentle writing guide lines near bottom of workbox
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  for (let ly = boxTop + boxHeight - 130; ly <= boxTop + boxHeight - 34; ly += 48) {
    ctx.beginPath();
    ctx.moveTo(100, ly);
    ctx.lineTo(1100, ly);
    ctx.stroke();
  }

  // Quick Check-in Question at Bottom
  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.roundRect(72, 1432, 1056, 76, 16);
  ctx.fill();

  ctx.fillStyle = '#92400E';
  ctx.font = '800 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('BONUS THINKING QUESTION:', 98, 1464);

  ctx.fillStyle = '#78350F';
  ctx.font = '600 16px system-ui, -apple-system, sans-serif';
  wrapCanvasText(ctx, activity.checkIn.prompt, 330, 1464, 774, 22, 2);

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Kidventure · Play • Learn • Create • Explore · Printable Activity Sheet',
    88,
    1540
  );

  const link = document.createElement('a');
  const slug = activity.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 36);
  link.download = `page-${String(activity.pageNumber).padStart(3, '0')}-${slug}-worksheet.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
