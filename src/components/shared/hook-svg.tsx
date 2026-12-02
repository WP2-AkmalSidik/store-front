"use client";

import { useId } from "react";

interface HookSvgProps {
  width?: number;
  height?: number;
  className?: string;
}

export function HookSvg({
  width = 40,
  height = 50,
  className,
}: HookSvgProps) {
  const rawId = useId();
  const gradId = `hk-${rawId.replace(/:/g, "")}`;
  const path =
    "M20 50V31C20 24 29.5 21.5 29.5 12.5C29.5 5 24.8 1.2 19.8 1.2C14.3 1.2 10.6 5 10.6 10.4";

  return (
    <svg
      className={className}
      viewBox="0 0 40 50"
      width={width}
      height={height}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x2="1">
          <stop offset="0" stopColor="#8b703d" />
          <stop offset=".35" stopColor="#f2e4c4" />
          <stop offset=".55" stopColor="#d5b576" />
          <stop offset="1" stopColor="#72592c" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path
          d={path}
          stroke="rgba(40,28,8,.2)"
          strokeWidth="3.6"
          transform="translate(.8 1.2)"
        />
        <path d={path} stroke="#7b6234" strokeWidth="3.4" />
        <path d={path} stroke={`url(#${gradId})`} strokeWidth="2.4" />
        <path
          d={path}
          stroke="#fbf4e2"
          strokeOpacity=".8"
          strokeWidth=".7"
          transform="translate(-.5 -.3)"
        />
      </g>
    </svg>
  );
}
