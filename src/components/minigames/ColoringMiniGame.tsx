import { Eraser } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const PASTEL_COLORS = [
  { name: 'نعناع باستيل', hex: '#99F6E4' },
  { name: 'لافندر', hex: '#DDD6FE' },
  { name: 'وردي ناعم', hex: '#FBCFE8' },
  { name: 'سماوي', hex: '#BAE6FD' },
  { name: 'أصفر زبدي', hex: '#FEF08A' },
  { name: 'خوخي', hex: '#FED7AA' },
];

export function ColoringMiniGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const [selectedColor, setSelectedColor] = useState(PASTEL_COLORS[0].hex);

  const fillWhiteCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    fillWhiteCanvas();
  }, [fillWhiteCanvas]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawSegment = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPosRef.current = pt;
    drawSegment(pt, { x: pt.x + 0.1, y: pt.y + 0.1 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const pt = getCanvasPoint(e);
    drawSegment(lastPosRef.current, pt);
    lastPosRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>لوّن الرسمة بأصابعك بألوان الباستيل:</span>
        <button
          type="button"
          onClick={fillWhiteCanvas}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 text-slate-100 cursor-pointer transition-colors"
        >
          <Eraser className="w-3.5 h-3.5 text-teal-300" />
          <span>مسح</span>
        </button>
      </div>

      {/* Painting Canvas + Crisp Transparent Line-Art SVG Overlay */}
      <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden border border-teal-300/30 bg-[#FFFDF9] shadow-inner">
        <canvas
          ref={canvasRef}
          width={560}
          height={320}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block touch-none cursor-crosshair"
        />

        {/* Cute Space Rocket & Smiling Star Line Art Overlay */}
        <svg
          viewBox="0 0 280 160"
          className="pointer-events-none absolute inset-0 w-full h-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Cute Rocket */}
          <path
            d="M140 22 C164 46 168 88 156 112 L124 112 C112 88 116 46 140 22 Z"
            stroke="#1E1B4B"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M124 88 L104 108 L120 112" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M156 88 L176 108 L160 112" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="140" cy="64" r="14" stroke="#1E1B4B" strokeWidth="3" />
          <path d="M128 112 L134 134 L140 122 L146 134 L152 112" stroke="#1E1B4B" strokeWidth="2.8" strokeLinejoin="round" />

          {/* Smiling Star */}
          <path
            d="M54 44 L60 58 L75 60 L64 70 L67 85 L54 78 L41 85 L44 70 L33 60 L48 58 Z"
            stroke="#1E1B4B"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="64" r="1.6" fill="#1E1B4B" />
          <circle cx="58" cy="64" r="1.6" fill="#1E1B4B" />
          <path d="M51 69 Q54 72 57 69" stroke="#1E1B4B" strokeWidth="1.8" strokeLinecap="round" />

          {/* Mini Ringed Planet */}
          <circle cx="225" cy="56" r="18" stroke="#1E1B4B" strokeWidth="2.8" />
          <ellipse cx="225" cy="58" rx="30" ry="8" transform="rotate(-16 225 58)" stroke="#1E1B4B" strokeWidth="2.6" />

          {/* Fluffy Clouds */}
          <path
            d="M36 132 C30 132 26 126 30 121 C32 115 41 114 46 118 C52 113 62 116 63 123 C69 124 69 132 62 132 Z"
            stroke="#1E1B4B"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M204 128 C198 128 194 122 198 117 C200 111 209 110 214 114 C220 109 230 112 231 119 C237 120 237 128 230 128 Z"
            stroke="#1E1B4B"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* 6 Pastel Color Swatches */}
      <div className="flex items-center justify-between gap-2 pt-1">
        {PASTEL_COLORS.map((c) => {
          const active = selectedColor === c.hex;
          return (
            <button
              key={c.hex}
              type="button"
              onClick={() => setSelectedColor(c.hex)}
              title={c.name}
              aria-label={c.name}
              className={`w-9 h-9 rounded-full cursor-pointer transition-transform duration-150 ${
                active ? 'scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#120E2D]' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          );
        })}
      </div>
    </div>
  );
}
