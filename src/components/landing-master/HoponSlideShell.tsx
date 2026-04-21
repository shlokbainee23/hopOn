import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { AbstractSlideBackground, type SlideVisualVariant } from "@/components/landing-master/AbstractSlideBackground";

type Props = {
  /** Abstract UI/network background — no stock photography */
  visualVariant: SlideVisualVariant;
  overlayStyle?: CSSProperties;
  watermark: string;
  watermarkClassName?: string;
  watermarkStyle?: CSSProperties;
  glow?: ReactNode;
  rootClassName?: string;
  children: ReactNode;
};

export function HoponSlideShell({
  visualVariant,
  overlayStyle,
  watermark,
  watermarkClassName = "",
  watermarkStyle,
  glow,
  rootClassName,
  children,
}: Props) {
  return (
    <div className={cn("hlm-slide relative h-full w-full overflow-hidden bg-hopon-bg", rootClassName)}>
      <AbstractSlideBackground variant={visualVariant} />
      <div className="hlm-slide-scrim" style={overlayStyle} />
      <div className="bg-grid" aria-hidden />
      <img
        className="pointer-events-none absolute inset-0 z-[3] h-full w-full opacity-[0.045]"
        src="/landing/dot-grid.svg"
        alt=""
        aria-hidden
        draggable={false}
      />
      <div
        className={["bg-watermark", watermarkClassName].filter(Boolean).join(" ")}
        style={watermarkStyle}
      >
        {watermark}
      </div>
      {glow}
      {children}
    </div>
  );
}
