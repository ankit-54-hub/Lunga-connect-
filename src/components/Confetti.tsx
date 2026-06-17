import React, { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  delay: number;
  duration: number;
  rotate: number;
}

const CONFETTI_COLORS = [
  "#22c55e", // green-500
  "#3b82f6", // blue-500
  "#eab308", // yellow-500
  "#ef4444", // red-500
  "#a855f7", // purple-500
  "#f97316", // orange-500
  "#06b6d4", // cyan-500
];

export const Confetti: React.FC = () => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const freshParticles: Particle[] = Array.from({ length: 80 }).map((_, index) => {
      const size = Math.random() * 8 + 6; // 6px - 14px
      const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      const x = Math.random() * 100; // % across screen width
      const y = -10 - Math.random() * 20; // % just above view height
      const delay = Math.random() * 2; // seconds delay
      const duration = Math.random() * 3 + 2.5; // fall duration 2.5s - 5.5s
      const rotate = Math.random() * 360;

      return {
        id: index,
        x,
        y,
        color,
        size,
        delay,
        duration,
        rotate,
      };
    });

    setParticles(freshParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-sm animate-fall"
          style={{
            left: `${p.x}%`,
            top: `${p.y}px`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            transform: `rotate(${p.rotate}deg)`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            animationIterationCount: 1,
            animationFillMode: "forwards",
            opacity: 0.85,
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(0px) rotate(0deg);
            opacity: 1;
          }
          85% {
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation-name: fall;
          animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
      `}</style>
    </div>
  );
};
