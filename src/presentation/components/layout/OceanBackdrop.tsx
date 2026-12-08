import { useState } from "react";

const BUBBLE_COUNT = 18;

interface Bubble {
  size: number;
  left: number;
  duration: number;
  delay: number;
}

function _createBubbles(): Bubble[] {
  return Array.from({ length: BUBBLE_COUNT }, () => ({
    size: Math.random() * 30 + 10,
    left: Math.random() * 100,
    duration: Math.random() * 10 + 10,
    delay: Math.random() * 8,
  }));
}

/** Rising bubbles and a drifting gold fish behind every page. Purely decorative. */
export function OceanBackdrop() {
  const [bubbles] = useState(_createBubbles);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {bubbles.map((bubble, index) => (
        <span
          key={index}
          className="absolute -bottom-32 animate-bubble rounded-full bg-[radial-gradient(circle_at_30%_30%,rgb(255_255_255/0.55),rgb(255_255_255/0.06))] opacity-0"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.left}%`,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`,
          }}
        />
      ))}
      <span className="absolute top-1/4 -left-32 h-7 w-20 animate-swim bg-gold opacity-7 [clip-path:polygon(0_50%,25%_0,80%_0,100%_50%,80%_100%,25%_100%)]" />
    </div>
  );
}
