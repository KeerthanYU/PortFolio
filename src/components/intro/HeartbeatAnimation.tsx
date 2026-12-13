import React, { useEffect, useRef } from 'react';

interface HeartbeatAnimationProps {
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
  onCanvasReady?: () => void;
}

interface GoldSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tint: 'ivory' | 'champagne' | 'bronze';
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function evaluateSingleHeartbeat(local: number): number {
  if (local < -0.5 || local > 0.65) return 0;
  const p = 0.14 * Math.exp(-Math.pow((local + 0.28) / 0.055, 2));
  const q = -0.24 * Math.exp(-Math.pow((local + 0.075) / 0.022, 2));
  const r = 1.0 * Math.exp(-Math.pow(local / 0.024, 2));
  const s = -0.36 * Math.exp(-Math.pow((local - 0.065) / 0.024, 2));
  const tw = 0.2 * Math.exp(-Math.pow((local - 0.28) / 0.075, 2));
  return p + q + r + s + tw;
}

function evaluateEcgWave(u: number, pulseGain = 1): number {
  const complexA = evaluateSingleHeartbeat((u - 0.34) / 0.24);
  const complexB = evaluateSingleHeartbeat((u - 0.66) / 0.24) * 0.88;
  return (complexA + complexB) * pulseGain;
}

export const HeartbeatAnimation: React.FC<HeartbeatAnimationProps> = ({
  timelineRef,
  isMobile,
  reducedMotion,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCanvasReadyRef = useRef(onCanvasReady);
  onCanvasReadyRef.current = onCanvasReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    onCanvasReadyRef.current?.();
    window.addEventListener('resize', resize, { passive: true });

    const sparks: GoldSpark[] = [];
    let peak1Triggered = false;
    let peak2Triggered = false;
    let ignitionTriggered = false;
    let finalBurstTriggered = false;
    let lastTime = timelineRef.current;
    let rafId = 0;

    const spawnBurst = (
      cx: number,
      cy: number,
      count: number,
      speedScale: number,
      upwardBias = 0
    ) => {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (78 + Math.random() * 235) * speedScale;
        const roll = Math.random();
        const tint: GoldSpark['tint'] =
          roll < 0.34 ? 'ivory' : roll < 0.84 ? 'champagne' : 'bronze';
        sparks.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - upwardBias,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.56,
          size: 1.2 + Math.random() * 1.9,
          tint,
        });
      }
    };

    const drawOrbitalShimmerArc = (
      cx: number,
      cy: number,
      radius: number,
      headAngle: number,
      tailLength: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      const tailAngle = headAngle - tailLength;
      const xStart = cx + Math.cos(tailAngle) * radius;
      const yStart = cy + Math.sin(tailAngle) * radius;
      const xEnd = cx + Math.cos(headAngle) * radius;
      const yEnd = cy + Math.sin(headAngle) * radius;

      const grad = ctx.createLinearGradient(xStart, yStart, xEnd, yEnd);
      grad.addColorStop(0, 'rgba(197, 164, 109, 0)');
      grad.addColorStop(0.55, `rgba(230, 201, 138, ${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(245, 241, 232, ${alpha * 0.96})`);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, tailAngle, headAngle);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#E6C98A';
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Pinpoint metallic glint at packet head
      ctx.fillStyle = `rgba(245, 241, 232, ${alpha * 0.92})`;
      ctx.beginPath();
      ctx.arc(xEnd, yEnd, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = () => {
      const t = timelineRef.current;
      const dt = Math.min(0.05, Math.max(0.001, t - lastTime));
      lastTime = t;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.47;
      const floorY = height * 0.78;
      const spanWidth = Math.min(width * 0.84, 1060);
      const ecgAmp = Math.min(height * 0.17, isMobile ? 82 : 124);
      const baseRadius = Math.min(width, height) * (isMobile ? 0.28 : 0.25);

      // Scene 1 (0 -> 1.4s): Subtle champagne-gold studio core glint & floor sheen
      if (t >= 0.2 && t <= 1.5) {
        const preGlow =
          smoothstep(0.2, 1.25, t) * (1 - smoothstep(1.32, 1.5, t));
        const r = 16 + Math.sin(t * 5.2) * 3;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.2);
        grad.addColorStop(0, `rgba(245, 241, 232, ${preGlow * 0.42})`);
        grad.addColorStop(0.35, `rgba(230, 201, 138, ${preGlow * 0.22})`);
        grad.addColorStop(0.7, `rgba(197, 164, 109, ${preGlow * 0.08})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scene 2 (1.4 -> 2.85s): Golden Ignition Charge, Shockwave & Radial Rays
      if (t >= 1.35 && t <= 2.9) {
        const charge = smoothstep(1.35, 1.98, t);
        const fade = 1 - smoothstep(2.2, 2.88, t);
        const intensity = charge * fade;

        // Luminous warm-ivory & champagne-gold ignition core
        const coreR = (9 + charge * 52) * (t >= 1.94 ? 1.32 : 1);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.2);
        grad.addColorStop(0, `rgba(255, 252, 244, ${intensity * 0.96})`);
        grad.addColorStop(0.22, `rgba(230, 201, 138, ${intensity * 0.84})`);
        grad.addColorStop(0.54, `rgba(197, 164, 109, ${intensity * 0.34})`);
        grad.addColorStop(0.8, `rgba(198, 107, 56, ${intensity * 0.09})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Warm gold reflection pool on dark studio floor
        const floorGrad = ctx.createRadialGradient(cx, floorY, 0, cx, floorY, spanWidth * 0.38);
        floorGrad.addColorStop(0, `rgba(230, 201, 138, ${intensity * 0.28})`);
        floorGrad.addColorStop(0.45, `rgba(197, 164, 109, ${intensity * 0.14})`);
        floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.translate(cx, floorY);
        ctx.scale(1, 0.24);
        ctx.fillStyle = floorGrad;
        ctx.beginPath();
        ctx.arc(0, 0, spanWidth * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Controlled circular golden shockwave ring at t = 1.96s
        if (t >= 1.96 && t <= 2.88) {
          const wave = (t - 1.96) / 0.92;
          const waveRadius = wave * Math.min(width, height) * 0.54;
          ctx.save();
          ctx.strokeStyle = `rgba(230, 201, 138, ${(1 - wave) * 0.78})`;
          ctx.lineWidth = Math.max(1, (1 - wave) * 3.8);
          ctx.shadowColor = '#C5A46D';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(cx, cy, waveRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(245, 241, 232, ${(1 - wave) * 0.42})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, waveRadius * 0.92, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (!ignitionTriggered && t >= 1.96) {
        ignitionTriggered = true;
        spawnBurst(cx, cy, isMobile ? 20 : 38, 0.95);
      }

      // Scene 3 -> Scene 5: Golden Left-to-Right ECG Waveform -> Circular Energy Ring
      if (t >= 2.8 && t <= 7.5) {
        const drawProgress = smoothstep(2.85, 3.8, t);
        const morph = smoothstep(3.85, 4.78, t);
        const expandFactor = 1 + smoothstep(4.78, 5.3, t) * 0.12;
        const finalPulse =
          reducedMotion
            ? 1
            : 1 + Math.exp(-Math.pow((t - 6.62) / 0.15, 2)) * 0.11;

        const ringAlpha =
          smoothstep(2.8, 3.0, t) *
          (1 - smoothstep(4.95, 5.45, t) * 0.54 + smoothstep(6.48, 6.65, t) * 0.42) *
          (1 - smoothstep(6.78, 7.42, t));

        const beatPulse = reducedMotion
          ? 1
          : 1 +
            Math.exp(-Math.pow((t - 3.22) / 0.1, 2)) * 0.24 +
            Math.exp(-Math.pow((t - 3.68) / 0.1, 2)) * 0.24 +
            Math.exp(-Math.pow((t - 4.78) / 0.14, 2)) * 0.26 +
            Math.exp(-Math.pow((t - 6.62) / 0.14, 2)) * 0.3;

        // Left-to-right peak spark emissions as waveform draws past complexes A & B
        if (!peak1Triggered && drawProgress >= 0.35) {
          peak1Triggered = true;
          spawnBurst(
            cx + (0.34 - 0.5) * spanWidth,
            cy - ecgAmp * 0.92,
            isMobile ? 10 : 18,
            0.55,
            28
          );
        }
        if (!peak2Triggered && drawProgress >= 0.67) {
          peak2Triggered = true;
          spawnBurst(
            cx + (0.66 - 0.5) * spanWidth,
            cy - ecgAmp * 0.84,
            isMobile ? 10 : 18,
            0.55,
            28
          );
        }

        const sampleCount = isMobile ? 180 : 280;
        const points: Array<{ x: number; y: number }> = [];
        const startU = 0;
        const endU = drawProgress;
        const ringRadius = baseRadius * expandFactor * finalPulse;
        const ringRot = reducedMotion ? 0 : t * 0.22;

        if (endU > 0.005) {
          for (let i = 0; i <= sampleCount; i++) {
            const frac = i / sampleCount;
            const u = startU + frac * endU;
            const ecgValue = evaluateEcgWave(u, beatPulse);

            const flatX = cx + (u - 0.5) * spanWidth;
            const flatY = cy - ecgValue * ecgAmp;

            const theta = (u - 0.5) * Math.PI * 2 - Math.PI / 2 + ringRot;
            const radialPulse =
              ringRadius + ecgValue * ecgAmp * (1 - morph * 0.8) * 0.4;
            const circX = cx + Math.cos(theta) * radialPulse;
            const circY = cy + Math.sin(theta) * radialPulse;

            points.push({
              x: flatX + (circX - flatX) * morph,
              y: flatY + (circY - flatY) * morph,
            });
          }
        }

        if (points.length > 1 && ringAlpha > 0.01) {
          // Soft champagne-gold floor reflection beneath waveform/ring
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < points.length; i++) {
            const rx = points[i].x;
            const ry = floorY + (points[i].y - cy) * 0.22 + 24;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.strokeStyle = `rgba(197, 164, 109, ${ringAlpha * 0.16})`;
          ctx.lineWidth = 7;
          ctx.shadowColor = '#C5A46D';
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.restore();

          // Metallic multi-stop champagne-gold gradient sweep across horizontal/ring bounds
          const goldGrad = ctx.createLinearGradient(
            cx - spanWidth * 0.45,
            cy,
            cx + spanWidth * 0.45,
            cy
          );
          goldGrad.addColorStop(0, `rgba(167, 131, 78, ${ringAlpha * 0.92})`);
          goldGrad.addColorStop(0.32, `rgba(197, 164, 109, ${ringAlpha * 0.96})`);
          goldGrad.addColorStop(0.55, `rgba(230, 201, 138, ${ringAlpha})`);
          goldGrad.addColorStop(0.8, `rgba(197, 164, 109, ${ringAlpha * 0.96})`);
          goldGrad.addColorStop(1, `rgba(167, 131, 78, ${ringAlpha * 0.92})`);

          // Subtle ambient golden aura
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
          }
          ctx.strokeStyle = `rgba(197, 164, 109, ${ringAlpha * 0.3})`;
          ctx.lineWidth = 7.5;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#C5A46D';
          ctx.shadowBlur = 22;
          ctx.stroke();

          // Primary metallic gold body
          ctx.strokeStyle = goldGrad;
          ctx.lineWidth = 2.4;
          ctx.shadowBlur = 12;
          ctx.stroke();

          // Crisp warm-ivory specular center filament
          ctx.strokeStyle = `rgba(245, 241, 232, ${ringAlpha * (0.76 - morph * 0.34)})`;
          ctx.lineWidth = 0.95;
          ctx.shadowBlur = 4;
          ctx.stroke();

          // Luminous drawing head dot while ECG traces left-to-right
          if (drawProgress < 0.99 && morph < 0.1) {
            const headPt = points[points.length - 1];
            const tipGrad = ctx.createRadialGradient(
              headPt.x,
              headPt.y,
              0,
              headPt.x,
              headPt.y,
              14
            );
            tipGrad.addColorStop(0, `rgba(255, 251, 242, ${ringAlpha})`);
            tipGrad.addColorStop(0.45, `rgba(230, 201, 138, ${ringAlpha * 0.65})`);
            tipGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = tipGrad;
            ctx.beginPath();
            ctx.arc(headPt.x, headPt.y, 14, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Restrained golden pulse ripples at ring completion (4.78s) and final dissolve (6.62s)
        if (!reducedMotion && t >= 4.75 && t <= 5.4) {
          const w = (t - 4.75) / 0.65;
          ctx.save();
          ctx.strokeStyle = `rgba(230, 201, 138, ${(1 - w) * 0.48})`;
          ctx.lineWidth = 1.8 * (1 - w);
          ctx.beginPath();
          ctx.arc(cx, cy, ringRadius + w * 84, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (!reducedMotion && t >= 6.6 && t <= 7.4) {
          const w = (t - 6.6) / 0.8;
          ctx.save();
          ctx.strokeStyle = `rgba(230, 201, 138, ${(1 - w) * 0.72})`;
          ctx.lineWidth = 2.4 * (1 - w);
          ctx.beginPath();
          ctx.arc(cx, cy, ringRadius + w * 130, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Smooth metallic golden shimmer highlights orbiting the formed ring
        if (!reducedMotion && t >= 4.35 && t <= 6.85) {
          const shimmerAlpha =
            smoothstep(4.35, 4.85, t) *
            (1 - smoothstep(5.0, 5.5, t) * 0.45) *
            (1 - smoothstep(6.65, 6.85, t));

          drawOrbitalShimmerArc(cx, cy, ringRadius, t * 1.45, 0.72, shimmerAlpha * 0.88);
          drawOrbitalShimmerArc(
            cx,
            cy,
            ringRadius,
            t * 1.45 + Math.PI,
            0.58,
            shimmerAlpha * 0.68
          );
        }

        // Scene 5 gentle golden particle dissolve along ring circumference
        if (!finalBurstTriggered && t >= 6.64) {
          finalBurstTriggered = true;
          if (!reducedMotion) {
            const burstPts = isMobile ? 34 : 68;
            for (let i = 0; i < burstPts; i++) {
              const a = (i / burstPts) * Math.PI * 2;
              const px = cx + Math.cos(a) * ringRadius;
              const py = cy + Math.sin(a) * ringRadius;
              const speed = 78 + Math.random() * 190;
              const roll = Math.random();
              const tint: GoldSpark['tint'] =
                roll < 0.34 ? 'ivory' : roll < 0.86 ? 'champagne' : 'bronze';
              sparks.push({
                x: px,
                y: py,
                prevX: px,
                prevY: py,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed,
                life: 0,
                maxLife: 0.5 + Math.random() * 0.45,
                size: 1.3 + Math.random() * 1.8,
                tint,
              });
            }
          }
        }
      }

      // Render tapered golden sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.prevX = sp.x;
        sp.prevY = sp.y;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.955;
        sp.vy = sp.vy * 0.955 + 36 * dt;

        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        if (sp.tint === 'ivory') {
          ctx.strokeStyle = `rgba(245, 241, 232, ${alpha})`;
          ctx.shadowColor = '#E6C98A';
        } else if (sp.tint === 'champagne') {
          ctx.strokeStyle = `rgba(230, 201, 138, ${alpha})`;
          ctx.shadowColor = '#C5A46D';
        } else {
          ctx.strokeStyle = `rgba(198, 107, 56, ${alpha * 0.9})`;
          ctx.shadowColor = '#C66B38';
        }
        ctx.lineWidth = sp.size * alpha;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.moveTo(sp.prevX, sp.prevY);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [timelineRef, isMobile, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
};
