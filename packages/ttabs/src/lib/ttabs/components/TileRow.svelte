<script lang="ts">
  import TileColumn from "./TileColumn.svelte";
  import SplitResizer from "./SplitResizer.svelte";
  import type { TtabsProps } from "./props";
  import type { TileRowState } from "../types/tile-types";
  import { calculateSizes } from "../utils/size-utils";

  interface RowProps extends TtabsProps {
    heightPx?: number;
    isLast?: boolean;
    dividerPercent?: number;
  }

  let { ttabs, id, heightPx, isLast = false, dividerPercent }: RowProps = $props();
  const row = $derived(ttabs.getTile<TileRowState>(id));
  let width = $state(0);
  let resizing = $state(false);
  const sizedColumns = $derived(calculateSizes(width,
    (row?.columns ?? []).map(id => ({ id, size: ttabs.getColumn(id).width }))));
</script>

{#if row?.type === "row"}
  <div
    class="ttabs-row {ttabs.theme?.classes?.row || ''}"
    class:is-resizing={resizing}
    data-tile-id={id}
    style:height={heightPx !== undefined ? `${heightPx}px` : `${row.height.value}${row.height.unit}`}
    bind:clientWidth={width}
  >
    {#each sizedColumns as column, index (column.id)}
      <TileColumn
        {ttabs}
        id={column.id}
        widthPx={column.computedSize}
        dividerPercent={width > 0 ? 100 * column.computedSize / width : 0}
        isLast={index === sizedColumns.length - 1}
      />
    {/each}

    {#if !isLast}
      <SplitResizer {ttabs} {id} axis="row" value={dividerPercent} bind:resizing />
    {/if}
  </div>
{:else}
  <div class="ttabs-error {ttabs.theme?.classes?.error || ''}">
    Row not found or invalid type
  </div>
{/if}

<style>
  :global {
    .ttabs-row {
      display: flex;
      flex-direction: row;
      width: 100%;
      overflow: hidden;
      position: relative;
      color: var(--ttabs-text-color);
    }

    .ttabs-row.is-resizing {
      user-select: none;
    }

    .row-resizer {
      position: absolute;
      bottom: max(0px, var(--ttabs-row-resizer-offset));
      left: 0;
      width: 100%;
      height: var(--ttabs-row-resizer-size);
      cursor: row-resize;
      z-index: 10;
      transition: background-color 150ms ease-in-out;
    }

    .row-resizer:hover,
    .is-resizing .row-resizer {
      background-color: var(--ttabs-resizer-hover-color);
      transition-delay: 200ms;
    }

    .ttabs-error {
      padding: var(--ttabs-error-padding);
      color: var(--ttabs-error-color);
      background-color: var(--ttabs-error-bg);
      border: var(--ttabs-error-border);
      border-radius: none;
    }
  }
</style>
