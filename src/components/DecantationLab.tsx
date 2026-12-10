import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Shuffle } from 'lucide-react';

interface DecantationLabProps {
  resetKey: number;
}

type DecantMode = 'wastewater' | 'oil';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'sand' | 'mud' | 'float' | 'fine' | 'oil';
  targetY: number;
  settled: boolean;
}

const CANVAS_W = 280;
const CANVAS_H = 340;
const WATER_TOP = 54;
const WATER_BOTTOM = 310;
const BEAKER_LEFT = 42;
const BEAKER_RIGHT = 238;

function createParticles(mode: DecantMode): Particle[] {
  const list: Particle[] = [];
  if (mode === 'wastewater') {
    for (let i = 0; i < 20; i++) {
      list.push({
        x: BEAKER_LEFT + 12 + Math.random() * (BEAKER_RIGHT - BEAKER_LEFT - 24),
        y: WATER_TOP + 15 + Math.random() * (WATER_BOTTOM - WATER_TOP - 35),
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0,
        r: 4 + Math.random() * 2.5,
        kind: 'sand',
        targetY: WATER_BOTTOM + 6 - Math.random() * 14,
        settled: false,
      });
    }
    for (let i = 0; i < 34; i++) {
      list.push({
        x: BEAKER_LEFT + 10 + Math.random() * (BEAKER_RIGHT - BEAKER_LEFT - 20),
        y: WATER_TOP + 10 + Math.random() * (WATER_BOTTOM - WATER_TOP - 30),
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0,
        r: 2.5 + Math.random() * 2,
        kind: 'mud',
        targetY: WATER_BOTTOM - 8 - Math.random() * 20,
        settled: false,
      });
    }
    for (let i = 0; i < 12; i++) {
      list.push({
        x: BEAKER_LEFT + 12 + Math.random() * (BEAKER_RIGHT - BEAKER_LEFT - 24),
        y: WATER_TOP + 25 + Math.random() * (WATER_BOTTOM - WATER_TOP - 50),
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0,
        r: 3.5 + Math.random() * 2.5,
        kind: 'float',
        targetY: WATER_TOP + 6 + Math.random() * 10,
        settled: false,
      });
    }
    for (let i = 0; i < 14; i++) {
      list.push({
        x: BEAKER_LEFT + 12 + Math.random() * (BEAKER_RIGHT - BEAKER_LEFT - 24),
        y: WATER_TOP + 20 + Math.random() * (WATER_BOTTOM - WATER_TOP - 40),
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0,
        r: 1.6 + Math.random() * 0.9,
        kind: 'fine',
        targetY: WATER_TOP + 45 + Math.random() * 170,
        settled: false,
      });
    }
  } else {
    for (let i = 0; i < 65; i++) {
      list.push({
        x: BEAKER_LEFT + 10 + Math.random() * (BEAKER_RIGHT - BEAKER_LEFT - 20),
        y: WATER_TOP + 20 + Math.random() * (WATER_BOTTOM - WATER_TOP - 30),
        vx: (Math.random() - 0.5) * 0.5,
        vy: 0,
        r: 4 + Math.random() * 3.5,
        kind: 'oil',
        targetY: WATER_TOP + 8 + Math.random() * 38,
        settled: false,
      });
    }
  }
  return list;
}

export function DecantationLab({ resetKey }: DecantationLabProps) {
  const [mode, setMode] = useState<DecantMode>('wastewater');
  const [isRunning, setIsRunning] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 5>(1);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [simulatedMinutes, setSimulatedMinutes] = useState(0);
  const [hoveredZone, setHoveredZone] = useState<'top' | 'middle' | 'bottom' | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>(createParticles('wastewater'));
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const drawFrame = useCallback(
    (particles: Particle[], currentProgress: number, currentMode: DecantMode) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
        canvas.width = CANVAS_W * dpr;
        canvas.height = CANVAS_H * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      const t = currentProgress / 100;
      const beakerBottom = WATER_BOTTOM + 12;

      // Clip liquid, sludge mound, and particles strictly to the rounded beaker interior
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(BEAKER_LEFT, WATER_TOP);
      ctx.lineTo(BEAKER_LEFT, WATER_BOTTOM);
      ctx.quadraticCurveTo(BEAKER_LEFT, beakerBottom, BEAKER_LEFT + 12, beakerBottom);
      ctx.lineTo(BEAKER_RIGHT - 12, beakerBottom);
      ctx.quadraticCurveTo(BEAKER_RIGHT, beakerBottom, BEAKER_RIGHT, WATER_BOTTOM);
      ctx.lineTo(BEAKER_RIGHT, WATER_TOP);
      ctx.closePath();
      ctx.clip();

      // Liquid background color shifts from muddy to clearer as particles settle
      if (currentMode === 'wastewater') {
        const r = Math.round(145 - t * 65);
        const g = Math.round(120 + t * 52);
        const b = Math.round(92 + t * 125);
        const alpha = 0.72 - t * 0.34;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.fillRect(BEAKER_LEFT, WATER_TOP, BEAKER_RIGHT - BEAKER_LEFT, beakerBottom - WATER_TOP);
      } else {
        // Water below
        ctx.fillStyle = `rgba(14, 165, 233, ${0.35 + t * 0.1})`;
        ctx.fillRect(BEAKER_LEFT, WATER_TOP, BEAKER_RIGHT - BEAKER_LEFT, beakerBottom - WATER_TOP);
        // Emerging golden oil layer on top as t grows
        if (t > 0.15) {
          const oilHeight = 48 * Math.min(1, (t - 0.15) / 0.75);
          ctx.fillStyle = `rgba(234, 179, 8, ${0.4 + t * 0.45})`;
          ctx.fillRect(BEAKER_LEFT, WATER_TOP, BEAKER_RIGHT - BEAKER_LEFT, oilHeight);
          ctx.strokeStyle = 'rgba(202, 138, 4, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(BEAKER_LEFT, WATER_TOP + oilHeight);
          ctx.lineTo(BEAKER_RIGHT, WATER_TOP + oilHeight);
          ctx.stroke();
        }
      }

      // Draw settled sludge mound if wastewater settled
      if (currentMode === 'wastewater' && t > 0.2) {
        const moundHeight = 38 * Math.min(1, t * 1.15);
        ctx.fillStyle = 'rgba(87, 64, 46, 0.75)';
        ctx.beginPath();
        ctx.moveTo(BEAKER_LEFT, beakerBottom);
        ctx.lineTo(BEAKER_LEFT, beakerBottom - moundHeight * 0.7);
        ctx.quadraticCurveTo(
          (BEAKER_LEFT + BEAKER_RIGHT) / 2,
          beakerBottom - moundHeight * 1.15,
          BEAKER_RIGHT,
          beakerBottom - moundHeight * 0.75
        );
        ctx.lineTo(BEAKER_RIGHT, beakerBottom);
        ctx.closePath();
        ctx.fill();
      }

      // Draw particles
      for (const p of particles) {
        ctx.beginPath();
        if (p.kind === 'float') {
          ctx.fillStyle = '#4D7C0F';
          ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.65, 0.2, 0, Math.PI * 2);
        } else if (p.kind === 'sand') {
          ctx.fillStyle = '#B45309';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        } else if (p.kind === 'mud') {
          ctx.fillStyle = '#574234';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        } else if (p.kind === 'fine') {
          ctx.fillStyle = 'rgba(120, 90, 65, 0.55)';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = 'rgba(234, 179, 8, 0.85)';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      ctx.restore();

      // Draw Beaker Glass walls
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(BEAKER_LEFT - 10, 26);
      ctx.lineTo(BEAKER_LEFT, 38);
      ctx.lineTo(BEAKER_LEFT, WATER_BOTTOM);
      ctx.quadraticCurveTo(BEAKER_LEFT, WATER_BOTTOM + 12, BEAKER_LEFT + 12, WATER_BOTTOM + 12);
      ctx.lineTo(BEAKER_RIGHT - 12, WATER_BOTTOM + 12);
      ctx.quadraticCurveTo(BEAKER_RIGHT, WATER_BOTTOM + 12, BEAKER_RIGHT, WATER_BOTTOM);
      ctx.lineTo(BEAKER_RIGHT, 38);
      ctx.lineTo(BEAKER_RIGHT + 10, 26);
      ctx.stroke();

      // Graduation ticks
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
      ctx.lineWidth = 1.5;
      for (const gy of [100, 150, 200, 250]) {
        ctx.beginPath();
        ctx.moveTo(BEAKER_LEFT + 6, gy);
        ctx.lineTo(BEAKER_LEFT + 20, gy);
        ctx.stroke();
      }

      ctx.restore();
    },
    []
  );

  const handleResetBeaker = useCallback(
    (targetMode: DecantMode = mode) => {
      setIsRunning(false);
      progressRef.current = 0;
      setProgress(0);
      setSimulatedMinutes(0);
      const nextParticles = createParticles(targetMode);
      particlesRef.current = nextParticles;
      drawFrame(nextParticles, 0, targetMode);
    },
    [drawFrame, mode]
  );

  // Sync global lab reset
  const [lastReset, setLastReset] = useState(resetKey);
  if (resetKey !== lastReset) {
    setLastReset(resetKey);
    setMode('wastewater');
    setIsRunning(false);
    setSpeedMultiplier(1);
    progressRef.current = 0;
    setProgress(0);
    setSimulatedMinutes(0);
    particlesRef.current = createParticles('wastewater');
  }

  useEffect(() => {
    drawFrame(particlesRef.current, progressRef.current, mode);
  }, [drawFrame, mode, resetKey]);

  useEffect(() => {
    if (!isRunning) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(40, now - lastTime) / 16.67;
      lastTime = now;

      const rate = speedMultiplier * dt;
      progressRef.current = Math.min(100, progressRef.current + 0.28 * rate);

      const particles = particlesRef.current;
      for (const p of particles) {
        let speedFactor = 0.35;
        if (p.kind === 'sand') speedFactor = 1.25;
        else if (p.kind === 'mud') speedFactor = 0.55;
        else if (p.kind === 'float') speedFactor = 0.75;
        else if (p.kind === 'oil') speedFactor = 0.65;
        else if (p.kind === 'fine') speedFactor = 0.08;

        const dy = p.targetY - p.y;
        if (Math.abs(dy) > 1.2) {
          p.y += Math.sign(dy) * Math.min(Math.abs(dy), speedFactor * rate * 1.15);
          p.x += Math.sin(now * 0.004 + p.y * 0.1) * 0.12 * rate;
          p.x = Math.max(BEAKER_LEFT + 8, Math.min(BEAKER_RIGHT - 8, p.x));
        } else {
          p.settled = true;
        }
      }

      const roundedProgress = Math.round(progressRef.current);
      setProgress(roundedProgress);
      setSimulatedMinutes(Math.round((progressRef.current / 100) * 30));

      drawFrame(particles, progressRef.current, mode);

      if (progressRef.current < 100) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setIsRunning(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning, speedMultiplier, mode, drawFrame]);

  const handleModeChange = (nextMode: DecantMode) => {
    setMode(nextMode);
    handleResetBeaker(nextMode);
  };

  const statusLabel =
    progress < 15
      ? '▲ EN SUSPENSION (MÉLANGE TROUBLE)'
      : progress < 90
        ? '● SÉPARATION PAR GRAVITÉ EN COURS'
        : '● DÉCANTATION TERMINÉE';

  return (
    <section id="decantation" className="scroll-mt-20 py-14 border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-sky-700 mb-2">
              02. Technique n°1 · Laisser agir le temps et la gravité
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
              La décantation : séparer grâce à la masse
            </h2>
            <p className="mt-2 text-base text-slate-600 leading-relaxed">
              Lorsqu’on laisse reposer un mélange hétérogène sans l’agiter, les constituants les plus
              lourds (plus denses) coulent au fond, tandis que les plus légers remontent à la surface.
            </p>
          </div>

          <div
            role="group"
            aria-label="Choix du mélange à décanter"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
          >
            <button
              type="button"
              onClick={() => handleModeChange('wastewater')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'wastewater'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Eau usée (solides + liquide)
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('oil')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'oil'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Eau + huile (2 liquides)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Stage: Interactive Decantation Vessel */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="text-xs font-mono font-semibold text-slate-700">
                {statusLabel}
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600">
                <span>Temps écoulé : {String(simulatedMinutes).padStart(2, '0')} min</span>
                <span aria-hidden="true">·</span>
                <span>Séparation : {progress}%</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
              <div className="relative shrink-0 flex flex-col items-center">
                {hoveredZone && (
                  <div
                    role="tooltip"
                    className="absolute -top-2 -translate-y-full left-1/2 -translate-x-1/2 z-20 w-64 rounded-lg bg-slate-900 text-white p-3 shadow-lg pointer-events-none"
                  >
                    <div className="text-xs font-semibold text-sky-300 mb-1">
                      {hoveredZone === 'top'
                        ? mode === 'wastewater'
                          ? 'Surface : les flottants'
                          : 'Surface : couche d’huile'
                        : hoveredZone === 'middle'
                          ? mode === 'wastewater'
                            ? 'Milieu : le surnageant'
                            : 'Zone intermédiaire : eau'
                          : mode === 'wastewater'
                            ? 'Fond : le dépôt (sable et boues)'
                            : 'Fond : eau plus dense'}
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed">
                      {hoveredZone === 'top'
                        ? mode === 'wastewater'
                          ? 'Les graisses et débris légers, moins denses que l’eau, remontent à la surface.'
                          : 'L’huile est moins dense que l’eau : ses gouttelettes remontent pour former la couche supérieure.'
                        : hoveredZone === 'middle'
                          ? mode === 'wastewater'
                            ? 'L’eau devient plus claire au milieu, mais garde encore de très fines particules à filtrer ensuite.'
                            : 'L’eau et l’huile ne sont pas miscibles et forment deux couches séparées.'
                          : mode === 'wastewater'
                            ? 'La gravité entraîne le sable lourd puis les boues vers le fond du bécher.'
                            : 'Plus dense que l’huile, l’eau reste dans la partie basse du récipient.'}
                    </p>
                  </div>
                )}

                <div className="relative" style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}>
                  <canvas
                    ref={canvasRef}
                    style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
                    aria-label="Simulation interactive de décantation"
                  />

                  {/* Interactive hotspot zones over vessel layers */}
                  <button
                    type="button"
                    aria-label="Observer la zone supérieure du bécher"
                    onMouseEnter={() => setHoveredZone('top')}
                    onMouseLeave={() => setHoveredZone(null)}
                    onFocus={() => setHoveredZone('top')}
                    onBlur={() => setHoveredZone(null)}
                    onClick={() => setHoveredZone((z) => (z === 'top' ? null : 'top'))}
                    style={{ left: '42px', top: '48px', width: '196px', height: '56px' }}
                    className={`absolute rounded-t transition-colors cursor-pointer outline-none ${
                      hoveredZone === 'top'
                        ? 'border-2 border-dashed border-sky-600 bg-sky-400/10'
                        : 'border border-transparent'
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Observer la zone médiane du bécher"
                    onMouseEnter={() => setHoveredZone('middle')}
                    onMouseLeave={() => setHoveredZone(null)}
                    onFocus={() => setHoveredZone('middle')}
                    onBlur={() => setHoveredZone(null)}
                    onClick={() => setHoveredZone((z) => (z === 'middle' ? null : 'middle'))}
                    style={{ left: '42px', top: '106px', width: '196px', height: '148px' }}
                    className={`absolute transition-colors cursor-pointer outline-none ${
                      hoveredZone === 'middle'
                        ? 'border-2 border-dashed border-sky-600 bg-sky-400/10'
                        : 'border border-transparent'
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Observer le fond du bécher"
                    onMouseEnter={() => setHoveredZone('bottom')}
                    onMouseLeave={() => setHoveredZone(null)}
                    onFocus={() => setHoveredZone('bottom')}
                    onBlur={() => setHoveredZone(null)}
                    onClick={() => setHoveredZone((z) => (z === 'bottom' ? null : 'bottom'))}
                    style={{ left: '42px', top: '256px', width: '196px', height: '62px' }}
                    className={`absolute rounded-b transition-colors cursor-pointer outline-none ${
                      hoveredZone === 'bottom'
                        ? 'border-2 border-dashed border-sky-600 bg-sky-400/10'
                        : 'border border-transparent'
                    }`}
                  />
                </div>
                <span className="mt-1 text-[11px] text-slate-500 text-center">
                  Survole une zone du bécher (haut, milieu, fond) pour voir son explication
                </span>
              </div>

              {/* Dynamic Vocabulary Callouts aligned to layers */}
              <div className="flex flex-col justify-between h-64 w-full sm:w-64 text-xs space-y-3">
                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <span className="font-semibold text-slate-900 block">
                    {mode === 'wastewater' ? '1. Les flottants (graisses, débris)' : '1. Couche d’huile en haut'}
                  </span>
                  <span className="text-slate-600 mt-0.5 block">
                    {mode === 'wastewater'
                      ? 'Moins denses que l’eau : ils remontent à la surface.'
                      : 'L’huile est moins dense que l’eau et flotte au-dessus.'}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <span className="font-semibold text-sky-900 block">
                    2. Le surnageant (liquide clarifié)
                  </span>
                  <span className="text-slate-600 mt-0.5 block">
                    {mode === 'wastewater'
                      ? 'Eau beaucoup plus claire au milieu, mais gardant de fines particules invisibles à filtrer ensuite.'
                      : 'Couche d’eau transparente située sous l’huile.'}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-white border border-slate-200">
                  <span className="font-semibold text-amber-900 block">
                    {mode === 'wastewater' ? '3. Le dépôt (sable et boues)' : '3. Eau dense en bas'}
                  </span>
                  <span className="text-slate-600 mt-0.5 block">
                    {mode === 'wastewater'
                      ? 'Le sable lourd tombe vite, suivi des boues : la gravité les entraîne au fond.'
                      : 'Plus dense que l’huile, l’eau reste dans la partie inférieure.'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Deck: Controls & Physics Summary */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Commandes de l’expérience
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Observe ce qui se passe quand le mélange reste immobile et que la gravité agit sur
                  les constituants.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setIsRunning((prev) => !prev)}
                  disabled={progress >= 100}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      Mettre en pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      {progress > 0 && progress < 100 ? 'Reprendre' : 'Laisser décanter'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleResetBeaker(mode)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  Agiter le mélange
                </button>
              </div>

              {/* Speed toggle */}
              <div className="pt-2">
                <span className="block text-xs font-medium text-slate-700 mb-2">
                  Vitesse d’observation
                </span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSpeedMultiplier(1)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      speedMultiplier === 1
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ×1 Normale
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpeedMultiplier(5)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      speedMultiplier === 5
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    ×5 Accélérée
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2">
              <span className="font-semibold text-slate-900 block">
                Application aux eaux usées :
              </span>
              <p>
                Dans une station d’épuration, le bassin de décantation permet aux sables lourds et
                aux boues de se déposer au fond. Mais attention : les très fines particules restent
                en suspension et les substances dissoutes ne décantent jamais.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
