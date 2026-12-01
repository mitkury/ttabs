import type { SizeInfo } from "../types/tile-types";

/**
 * Represents the computed size information for an element
 */
export type ComputedSizeInfo = {
  /** Unique identifier of the element */
  id: string;
  /** Calculated size in pixels */
  computedSize: number;
  /** Indicates whether the element was scaled down to fit in the container */
  scaledDown: boolean;
};

/**
 * Parses a size value string into a SizeInfo object
 * @param size String representation of size (e.g., "100%", "260px")
 * @returns Parsed SizeInfo object
 */
export function parseSizeValue(size: string): SizeInfo {  
  // Parse percentage values
  if (size.endsWith('%')) {
    const percentValue = parseFloat(size);
    if (isNaN(percentValue)) {
      throw new Error(`Invalid percentage format: ${size}`);
    }
    return { value: percentValue, unit: '%' as const };
  }
  
  // Parse pixel values
  if (size.endsWith('px')) {
    const pixelValue = parseFloat(size);
    if (isNaN(pixelValue)) {
      throw new Error(`Invalid pixel format: ${size}`);
    }
    return { value: pixelValue, unit: 'px' as const };
  }
  
  // Try to parse as a number and assume it's a percentage (for backward compatibility)
  const numericValue = parseFloat(size);
  if (!isNaN(numericValue)) {
    return { value: numericValue, unit: '%' as const };
  }
  
  throw new Error(`Invalid size format: ${size}. Expected format: "100%" or "260px"`);
}

export type SizedTile = { id: string; size: SizeInfo };

function scalesFor(containerSize: number, elements: SizedTile[]) {
  let fixed = 0;
  let percent = 0;
  for (const { size } of elements) {
    if (size.unit === "px") fixed += size.value;
    else percent += size.value;
  }
  return {
    px: fixed > containerSize ? containerSize / fixed : 1,
    "%": percent > 0 ? Math.max(0, containerSize - fixed) / percent : 0,
  };
}

export function calculateSizes(containerSize: number, elements: SizedTile[]): ComputedSizeInfo[] {
  const scales = scalesFor(containerSize, elements);
  return elements.map(({ id, size }) => ({
    id,
    computedSize: size.value * scales[size.unit],
    scaledDown: size.unit === "px" && scales.px < 1,
  }));
}

/** Transfer visible pixels between neighbors, preserving the units of the saved layout. */
export function resizeAdjacent(containerSize: number, elements: SizedTile[], index: number, delta: number): SizedTile[] {
  const scales = scalesFor(containerSize, elements);
  const pixels = elements.map(({ size }) => size.value * scales[size.unit]);
  const minSize = 50;
  const movement = Math.max(-Math.max(0, pixels[index] - minSize),
    Math.min(delta, Math.max(0, pixels[index + 1] - minSize)));
  if (!movement) return elements;

  pixels[index] += movement;
  pixels[index + 1] -= movement;

  // When fixed panes already consume the whole container, revealing a flexible
  // pane requires storing the rendered pixel widths and redistributing its former zero space.
  const revealsFlexible = elements.some(({ size }, i) => size.unit === "%" && scales["%"] === 0 && pixels[i] > 0);
  // When every flexible weight was zero, the layout can also have unused
  // space. Giving the newly opened pane a weight would claim all of that space.
  const hasUnusedSpace = revealsFlexible && pixels.reduce((sum, value) => sum + value, 0) < containerSize - 1e-8;
  return elements.map(({ id, size }, i) => {
    if (hasUnusedSpace && size.unit === "%" && pixels[i] > 0) {
      return { id, size: { unit: "px", value: pixels[i] } };
    }
    if (!revealsFlexible && i !== index && i !== index + 1) return { id, size };
    const scale = revealsFlexible ? 1 : scales[size.unit];
    return { id, size: { unit: size.unit, value: pixels[i] / scale } };
  });
}
