import type { CSSProperties } from "react";

/** Inline style that sets the stagger delay used by reveal and rise animations. */
export function delay(ms: number, extra?: CSSProperties): CSSProperties {
  return { "--d": `${ms}ms`, ...extra } as CSSProperties;
}
