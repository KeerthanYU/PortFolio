import React, { useEffect, useRef } from 'react';

interface HeartbeatAnimationProps {
  timelineRef: React.MutableRefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  isGold: boolean;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function evaluateEcgWave(u: number, pulseGain = 1): number {
  const complexA = evaluateSingleHeartbeat((u - 0.34) / 0.24);
  const complexB = evaluateSingleHeartbeat((u - 0.66) / 0.24) * 0.88;
  return (complexA + complexB) * pulseGain;
}

function evaluateSingleHeartbeat(local: number): number {
  if (local < -0.5 || local > 0.65) return 0;
  const p = 0.14 * Math.exp(-Math.pow((local + 0.28) / 0.055, 2));
  const q = -0.24 * Math.exp(-Math.pow((local + 0.075) / 0.022, 2));
  const r = 1.0 * Math.exp(-Math.pow(local / 0.024, 2));
  const s = -0.36 * Math.exp(-Math.pow((local - 0.065) / 0.024, 2));
  const tw = 0.2 * Math.exp(-Math.pow((local - 0.28) / 0.075, 2));
  return p + q + r + s + tw;
}

export const HeartbeatAnimation: React.FC<HeartbeatAnimationProps> = ({
  timelineRef,
  isMobile,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    window.addEventListener('resize', resize, { passive: true });

    const sparks: SparkParticle[] = [];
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
      goldChance = 0.18
    ) => {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (95 + Math.random() * 290) * speedScale;
        sparks.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.52,
          size: 1.4 + Math.random() * 2.0,
          isGold: Math.random() < goldChance,
        });
      }
    };

    const drawElectricalArc = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      segments: number,
      jitter: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segments; i++) {
        const frac = i / segments;
        const px = x1 + (x2 - x1) * frac + (Math.random() - 0.5) * jitter;
        const py = y1 + (y2 - y1) * frac + (Math.random() - 0.5) * jitter;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(255, 42, 60, ${alpha})`;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#FF1E2D';
      ctx.shadowBlur = 16;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 232, 232, ${alpha * 0.85})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.restore();
    };

    const drawCircumferentialArc = (
      cx: number,
      cy: number,
      radius: number,
      startAngle: number,
      arcLen: number,
      alpha: number
    ) => {
      if (alpha <= 0.01) return;
      const steps = 11;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = startAngle + (i / steps) * arcLen;
        const rJitter = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 16;
        const px = cx + Math.cos(a) * (radius + rJitter);
        const py = cy + Math.sin(a) * (radius + rJitter);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(255, 58, 74, ${alpha})`;
      ctx.lineWidth = 1.9;
      ctx.shadowColor = '#FF1E2D';
      ctx.shadowBlur = 18;
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 224, 224, ${alpha * 0.7})`;
      ctx.lineWidth = 0.7;
      ctx.stroke();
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

      // Scene 1 (0 -> 1.5s): Subtle anticipation ambient core ember & floor horizon shimmer
      if (t >= 0.25 && t <= 1.65) {
        const preGlow =
          smoothstep(0.25, 1.35, t) * (1 - smoothstep(1.45, 1.65, t));
        const r = 18 + Math.sin(t * 7.5) * 4;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
        grad.addColorStop(0, `rgba(255, 40, 58, ${preGlow * 0.45})`);
        grad.addColorStop(0.45, `rgba(185, 28, 28, ${preGlow * 0.14})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scene 2 (1.5 -> 3.0s): Red Ignition Charge, Shockwave & Electrical Arcs
      if (t >= 1.5 && t <= 3.1) {
        const charge = smoothstep(1.5, 2.15, t);
        const fade = 1 - smoothstep(2.35, 3.05, t);
        const intensity = charge * fade;

        // Luminous ignition core
        const coreR = (10 + charge * 58) * (t >= 2.12 ? 1.35 : 1);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.2);
        grad.addColorStop(0, `rgba(255, 240, 240, ${intensity * 0.95})`);
        grad.addColorStop(0.2, `rgba(255, 34, 52, ${intensity * 0.85})`);
        grad.addColorStop(0.55, `rgba(185, 28, 28, ${intensity * 0.3})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Floor reflection glow pool
        const floorGrad = ctx.createRadialGradient(cx, floorY, 0, cx, floorY, spanWidth * 0.4);
        floorGrad.addColorStop(0, `rgba(255, 34, 52, ${intensity * 0.42})`);
        floorGrad.addColorStop(0.5, `rgba(153, 27, 27, ${intensity * 0.14})`);
        floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.save();
        ctx.translate(cx, floorY);
        ctx.scale(1, 0.22);
        ctx.fillStyle = floorGrad;
        ctx.beginPath();
        ctx.arc(0, 0, spanWidth * 0.4, 0, Math.PI * 2);
        ctx.restore();

        // Outward canvas shockwave rings at t = 2.13s
        if (t >= 2.12 && t <= 3.05) {
          const wave = (t - 2.12) / 0.93;
          const waveRadius = wave * Math.min(width, height) * 0.56;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 58, 74, ${(1 - wave) * 0.85})`;
          ctx.lineWidth = Math.max(1, (1 - wave) * 4.5);
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.arc(cx, cy, waveRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Electrical arcs snapping outward
        if (!reducedMotion && t >= 1.62 && t <= 2.9) {
          const arcAlpha =
            smoothstep(1.62, 2.15, t) * (1 - smoothstep(2.35, 2.9, t)) * 0.92;
          const arcCount = isMobile ? 4 : 7;
          for (let i = 0; i < arcCount; i++) {
            if (Math.random() < 0.65) {
              const ang = (i / arcCount) * Math.PI * 2 + Math.random() * 0.85;
              const len = 75 + Math.random() * 190;
              drawElectricalArc(
                cx,
                cy,
                cx + Math.cos(ang) * len,
                cy + Math.sin(ang) * len,
                8,
                22,
                arcAlpha
              );
            }
          }
        }
      }

      if (!ignitionTriggered && t >= 2.13) {
        ignitionTriggered = true;
        spawnBurst(cx, cy, isMobile ? 22 : 42, 1.05, 0.14);
      }

      // Scene 3 -> Scene 5: Heartbeat Waveform Firing -> Circular Energy Ring
      if (t >= 2.95 && t <= 7.85) {
        const drawProgress = smoothstep(3.0, 3.85, t);
        const morph = smoothstep(3.95, 4.95, t);
        const expandFactor = 1 + smoothstep(5.0, 5.5, t) * 0.14;
        const finalPulse =
          reducedMotion
            ? 1
            : 1 + Math.exp(-Math.pow((t - 7.05) / 0.15, 2)) * 0.13;
        const ringAlpha =
          smoothstep(2.95, 3.12, t) *
          (1 - smoothstep(5.15, 5.65, t) * 0.56 + smoothstep(6.9, 7.08, t) * 0.44) *
          (1 - smoothstep(7.15, 7.7, t));

        const beatPulse = reducedMotion
          ? 1
          : 1 +
            Math.exp(-Math.pow((t - 3.38) / 0.1, 2)) * 0.28 +
            Math.exp(-Math.pow((t - 3.88) / 0.1, 2)) * 0.28 +
            Math.exp(-Math.pow((t - 5.02) / 0.14, 2)) * 0.3 +
            Math.exp(-Math.pow((t - 7.05) / 0.14, 2)) * 0.35;

        // Spawn peak sparks as horizontal ECG crosses R peaks
        if (!peak1Triggered && drawProgress >= 0.66) {
          peak1Triggered = true;
          spawnBurst(cx + (0.34 - 0.5) * spanWidth, cy - ecgAmp * 0.95, isMobile ? 12 : 22, 0.7, 0.16);
        }
        if (!peak2Triggered && drawProgress >= 0.94) {
          peak2Triggered = true;
          spawnBurst(cx + (0.66 - 0.5) * spanWidth, cy - ecgAmp * 0.85, isMobile ? 12 : 22, 0.7, 0.16);
        }

        const sampleCount = isMobile ? 180 : 280;
        const points: Array<{ x: number; y: number }> = [];
        const startU = 0.5 - drawProgress * 0.5;
        const endU = 0.5 + drawProgress * 0.5;
        const ringRadius = baseRadius * expandFactor * finalPulse;
        const ringRot = reducedMotion ? 0 : t * 0.28;

        for (let i = 0; i <= sampleCount; i++) {
          const frac = i / sampleCount;
          const u = startU + frac * (endU - startU);
          const ecgValue = evaluateEcgWave(u, beatPulse);

          const flatX = cx + (u - 0.5) * spanWidth;
          const flatY = cy - ecgValue * ecgAmp;

          const theta = (u - 0.5) * Math.PI * 2 - Math.PI / 2 + ringRot;
          const radialPulse =
            ringRadius + ecgValue * ecgAmp * (1 - morph * 0.78) * 0.42;
          const circX = cx + Math.cos(theta) * radialPulse;
          const circY = cy + Math.sin(theta) * radialPulse;

          points.push({
            x: flatX + (circX - flatX) * morph,
            y: flatY + (circY - flatY) * morph,
          });
        }

        if (points.length > 1 && ringAlpha > 0.01) {
          // Soft mirrored reflection on lower studio floor
          ctx.save();
          ctx.beginPath();
          for (let i = 0; i < points.length; i++) {
            const rx = points[i].x;
            const ry = floorY + (points[i].y - cy) * 0.22 + 28;
            if (i === 0) ctx.moveTo(rx, ry);
            else ctx.lineTo(rx, ry);
          }
          ctx.strokeStyle = `rgba(220, 38, 38, ${ringAlpha * 0.18})`;
          ctx.lineWidth = 8;
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 24;
          ctx.stroke();
          ctx.restore();

          // Primary glowing waveform / circular ring
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 1; i < points.length; i++) {
            ctx.lineTo(points[i].x, points[i].y);
          }
          ctx.strokeStyle = `rgba(255, 30, 45, ${ringAlpha * 0.42})`;
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = '#FF1E2D';
          ctx.shadowBlur = 28;
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 44, 64, ${ringAlpha * 0.98})`;
          ctx.lineWidth = 2.8;
          ctx.shadowBlur = 16;
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 228, 228, ${ringAlpha * (0.78 - morph * 0.35)})`;
          ctx.lineWidth = 1.05;
          ctx.shadowBlur = 5;
          ctx.stroke();
          ctx.restore();
        }

        // Subtle pulse burst shockwaves at heartbeat 5.02s and 7.05s
        if (!reducedMotion && t >= 4.98 && t <= 5.65) {
          const w = (t - 4.98) / 0.67;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 70, 88, ${(1 - w) * 0.6})`;
          ctx.lineWidth = 2.2 * (1 - w);
          ctx.beginPath();
          ctx.arc(cx, cy, ringRadius + w * 95, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (!reducedMotion && t >= 7.0 && t <= 7.8) {
          const w = (t - 7.0) / 0.8;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 50, 70, ${(1 - w) * 0.85})`;
          ctx.lineWidth = 3 * (1 - w);
          ctx.beginPath();
          ctx.arc(cx, cy, ringRadius + w * 145, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Circumferential electrical arcs traveling along formed circular ring
        if (!reducedMotion && t >= 4.45 && t <= 7.15) {
          const arcStrength =
            smoothstep(4.45, 4.95, t) *
            (1 - smoothstep(5.2, 5.7, t) * 0.62) *
            (1 - smoothstep(6.95, 7.15, t));

          if (Math.random() < 0.55) {
            const a1 = Math.random() * Math.PI * 2;
            drawCircumferentialArc(
              cx,
              cy,
              ringRadius,
              a1,
              0.38 + Math.random() * 0.45,
              arcStrength * 0.9
            );
          }
          if (!isMobile && Math.random() < 0.45) {
            const a2 = Math.random() * Math.PI * 2;
            drawCircumferentialArc(
              cx,
              cy,
              ringRadius * 1.03,
              a2,
              0.3 + Math.random() * 0.35,
              arcStrength * 0.72
            );
          }
        }

        // Scene 5 final ring breakup burst
        if (!finalBurstTriggered && t >= 7.08) {
          finalBurstTriggered = true;
          if (!reducedMotion) {
            const burstPts = isMobile ? 36 : 72;
            for (let i = 0; i < burstPts; i++) {
              const a = (i / burstPts) * Math.PI * 2;
              const px = cx + Math.cos(a) * ringRadius;
              const py = cy + Math.sin(a) * ringRadius;
              const speed = 95 + Math.random() * 230;
              sparks.push({
                x: px,
                y: py,
                prevX: px,
                prevY: py,
                vx: Math.cos(a) * speed,
                vy: Math.sin(a) * speed,
                life: 0,
                maxLife: 0.48 + Math.random() * 0.48,
                size: 1.4 + Math.random() * 2.0,
                isGold: Math.random() < 0.3,
              });
            }
          }
        }
      }

      // Update and render spark trails cleanly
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
        sp.vy = sp.vy * 0.955 + 48 * dt;

        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.strokeStyle = sp.isGold
          ? `rgba(197, 164, 109, ${alpha})`
          : `rgba(255, 72, 88, ${alpha})`;
        ctx.lineWidth = sp.size * alpha;
        ctx.lineCap = 'round';
        ctx.shadowColor = sp.isGold ? '#C5A46D' : '#FF1E2D';
        ctx.shadowBlur = 10;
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
