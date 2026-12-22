import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { assetUrl } from "@shared/lib/assetUrl";

const SMOKE_CLOUDS = [
  { top: "30%", left: "5%", size: "70%", color: "rgb(190 40 40 / 0.55)" },
  { top: "50%", left: "35%", size: "65%", color: "rgb(140 130 145 / 0.4)" },
  { top: "65%", left: "-5%", size: "60%", color: "rgb(160 25 30 / 0.5)" },
  { top: "15%", left: "45%", size: "55%", color: "rgb(120 135 160 / 0.35)" },
];

/*
 * The moving red-light backdrop behind the sign-in card. The red beam sweeps
 * and flickers, the spotlight pulses, and smoke clouds roll across the floor.
 * People who ask their device for less motion get the still photo.
 */
export function LoginBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scope = createScope({
      root: rootRef,
      mediaQueries: { reduceMotion: "(prefers-reduced-motion: reduce)" },
    }).add((self) => {
      if (self?.matches.reduceMotion) return;
      const sway = { loop: true, alternate: true, ease: "inOutSine" } as const;

      animate("[data-backdrop=photo]", {
        scale: [1.08, 1.22],
        x: ["-3%", "3%"],
        y: ["2%", "-2%"],
        duration: 14000,
        ...sway,
      });

      // The red beam sweeps up and down like a stage light and flickers as it goes.
      animate("[data-backdrop=beam]", {
        rotate: ["22deg", "44deg"],
        duration: 6000,
        ...sway,
      });
      animate("[data-backdrop=beam-glow]", {
        opacity: [
          { to: 1, duration: 700 },
          { to: 0.45, duration: 300 },
          { to: 0.9, duration: 500 },
          { to: 0.3, duration: 1500 },
        ],
        loop: true,
        ease: "inOutQuad",
      });

      animate("[data-backdrop=spot]", {
        opacity: [0.2, 0.85],
        scale: [0.85, 1.25],
        duration: 3500,
        ...sway,
      });

      rootRef.current
        ?.querySelectorAll<HTMLElement>("[data-backdrop=smoke]")
        .forEach((cloud, index) => {
          const direction = index % 2 === 0 ? 1 : -1;
          animate(cloud, {
            x: [`${-25 * direction}%`, `${25 * direction}%`],
            y: [`${10 * direction}%`, `${-12 * direction}%`],
            scale: [0.85, 1.3],
            rotate: [0, 40 * direction],
            opacity: [0.35, 0.95],
            duration: 7000 + index * 1800,
            delay: index * 700,
            ...sway,
          });
        });
    });

    return () => {
      scope.revert();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        data-backdrop="photo"
        src={assetUrl("images/brand/login-backdrop.jpg")}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div
        data-backdrop="beam"
        className="absolute top-[2%] -left-[8%] h-28 w-[95%] origin-left"
        style={{ transform: "rotate(33deg)" }}
      >
        <div
          data-backdrop="beam-glow"
          className="size-full bg-linear-to-r from-[#ff3030] via-[#c0101a]/60 to-transparent mix-blend-screen blur-2xl"
        />
      </div>
      <div
        data-backdrop="spot"
        className="absolute -top-[12%] -right-[12%] size-[60%] rounded-full bg-[radial-gradient(circle,rgb(185_210_240/0.6),transparent_65%)] mix-blend-screen blur-2xl"
      />
      {SMOKE_CLOUDS.map((cloud) => (
        <div
          key={`${cloud.top}-${cloud.left}`}
          data-backdrop="smoke"
          className="absolute rounded-full blur-3xl"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.size,
            height: cloud.size,
            background: `radial-gradient(circle, ${cloud.color}, transparent 70%)`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(5_4_3/0.6))]" />
    </div>
  );
}
