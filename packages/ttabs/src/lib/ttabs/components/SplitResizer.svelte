<script lang="ts">
  import type { TtabsProps } from "./props";
  import { resizeAdjacent } from "../utils/size-utils";

  interface Props extends TtabsProps {
    axis: "row" | "column";
    value?: number;
    resizing?: boolean;
  }

  let { ttabs, id, axis, value, resizing = $bindable(false) }: Props = $props();
  let divider: HTMLElement;
  let pointerId: number | null = null;
  let start = 0;
  let apply: ((delta: number) => void) | null = null;

  function beginResize() {
    const parent = ttabs.getTile(id)?.parent;
    const container = divider.parentElement?.parentElement;
    if (!parent || !container) return null;
    const siblings = () => axis === "column" ? ttabs.getRow(parent).columns : ttabs.getGrid(parent).rows;
    const ids = siblings();
    const index = ids.indexOf(id);
    if (index < 0 || index + 1 >= ids.length) return null;
    const elements = ids.map(id => ({
      id, size: axis === "column" ? ttabs.getColumn(id).width : ttabs.getRow(id).height,
    }));
    const extent = axis === "column" ? container.clientWidth : container.clientHeight;
    return (delta: number) => {
      if (!ttabs.getTile(parent) || siblings() !== ids) return;
      ttabs.resizeTiles(resizeAdjacent(extent, elements, index, delta));
    };
  }

  function pointerDown(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || pointerId !== null) return;
    apply = beginResize();
    if (!apply) return;
    pointerId = event.pointerId;
    start = axis === "column" ? event.clientX : event.clientY;
    divider.setPointerCapture(pointerId);
    resizing = true;
    event.preventDefault();
  }

  function pointerMove(event: PointerEvent) {
    if (event.pointerId === pointerId) apply?.((axis === "column" ? event.clientX : event.clientY) - start);
  }

  function finish(event?: PointerEvent) {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return;
    if (divider.hasPointerCapture(pointerId)) divider.releasePointerCapture(pointerId);
    resizing = false;
    pointerId = null;
    apply = null;
  }

  function keyDown(event: KeyboardEvent) {
    const smaller = axis === "column" ? "ArrowLeft" : "ArrowUp";
    const larger = axis === "column" ? "ArrowRight" : "ArrowDown";
    if (event.key !== smaller && event.key !== larger) return;
    event.preventDefault();
    beginResize()?.(event.key === smaller ? -10 : 10);
  }
</script>

<svelte:window onblur={() => finish()} />

<!-- A focusable separator implements the draggable window splitter pattern. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<div
  bind:this={divider}
  class="{axis}-resizer {ttabs.theme?.classes?.[`${axis}-resizer`] || ''}"
  role="separator"
  aria-label={axis === "column" ? "Resize columns" : "Resize rows"}
  aria-valuenow={value === undefined ? undefined : Math.round(value)}
  aria-orientation={axis === "column" ? "vertical" : "horizontal"}
  tabindex="0"
  onpointerdown={pointerDown}
  onpointermove={pointerMove}
  onpointerup={finish}
  onpointercancel={finish}
  onlostpointercapture={finish}
  onkeydown={keyDown}
  style:touch-action="none"
></div>
