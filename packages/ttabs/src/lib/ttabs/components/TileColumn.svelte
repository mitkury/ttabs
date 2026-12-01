<script lang="ts">
  import TilePanel from "./TilePanel.svelte";
  import TileGrid from "./TileGrid.svelte";
  import SplitResizer from "./SplitResizer.svelte";
  import type { TtabsProps } from "./props";
  import type {
    TileColumnState,
  } from "../types/tile-types";
  import type { Component } from "svelte";

  interface ColumnProps extends TtabsProps {
    widthPx: number;
    isLast?: boolean;
    dividerPercent?: number;
  }

  let { ttabs, id, widthPx, isLast = false, dividerPercent }: ColumnProps = $props();

  const widthStyle = $derived(`width: ${widthPx}px;`);

  const column = $derived(ttabs.getTile<TileColumnState>(id));


  // Check if column width is zero
  const isZeroWidth = $derived(widthPx === 0);

  // Get the child panel, grid, or content
  const childId = $derived(column?.type === "column" ? column.child : null);
  
  const childTile = $derived(childId ? ttabs.getTile(childId) : null);

  let DirectComponent = $state<Component<any> | null>(null);
  let componentProps = $state<Record<string, any>>({});

  $effect(() => {
    // Check if child is content with componentId
    if (childTile?.type === "content" && childTile.componentId) {
      const componentData = ttabs.getContentComponent(childTile.componentId);
      if (componentData) {
        // Set the component to render
        DirectComponent = componentData.component;

        // Create combined props
        componentProps = {
          ...componentData.defaultProps,
          ...childTile.data?.componentProps,
          ttabs,
          contentId: childId,
        };
      } else {
        DirectComponent = null;
      }
    } else {
      DirectComponent = null;
    }
  });

  let resizing = $state(false);
</script>

{#if column?.type === "column"}
  <div
    class="ttabs-column {ttabs.theme?.classes?.column || ''}"
    class:is-resizing={resizing}
    class:zero-width={isZeroWidth}
    data-tile-id={id}
    style={widthStyle}
  >
    {#if childTile?.type === "panel" && childId !== null}
      <TilePanel {ttabs} id={childId} />
    {:else if childTile?.type === "grid" && childId !== null}
      <TileGrid {ttabs} id={childId} />
    {:else if childTile?.type === "content" && DirectComponent}
      <div
        class="ttabs-direct-content {ttabs.theme?.classes?.['direct-content'] ||
          ''}"
      >
        <DirectComponent {...componentProps} />
      </div>
    {/if}

    {#if !isLast && !isZeroWidth}
      <SplitResizer {ttabs} {id} axis="column" value={dividerPercent} bind:resizing />
    {/if}
  </div>
{:else}
  <div class="ttabs-error {ttabs.theme?.classes?.error || ''}">
    Column not found or invalid type
  </div>
{/if}

<style>
  :global {
    .ttabs-column {
      flex-shrink: 0;
      overflow: hidden;
      border-right: var(--ttabs-column-border);
      position: relative;
      color: var(--ttabs-text-color);
      background-color: var(--ttabs-panel-bg);
    }

    .ttabs-column.zero-width {
      border-right: none;
    }

    .ttabs-column:last-child {
      border-right: none;
    }

    .ttabs-column.is-resizing {
      user-select: none;
    }

    .ttabs-direct-content {
      width: 100%;
      height: 100%;
      overflow: auto;
      color: var(--ttabs-content-text-color);
      background-color: var(--ttabs-content-bg);
    }

    .column-resizer {
      position: absolute;
      top: 0;
      right: max(0px, var(--ttabs-column-resizer-offset));
      width: var(--ttabs-column-resizer-size);
      height: 100%;
      cursor: col-resize;
      z-index: 10;
      transition: background-color 150ms ease-in-out;
    }

    .column-resizer:hover,
    .is-resizing .column-resizer {
      background-color: var(
        --ttabs-resizer-hover-color,
        rgba(74, 108, 247, 0.6)
      );
      transition-delay: 200ms;
    }

    .ttabs-error {
      padding: var(--ttabs-error-padding);
      color: var(--ttabs-error-color);
      background-color: var(--ttabs-error-bg);
      border: var(--ttabs-error-border);
      border-radius: var(--ttabs-error-border-radius);
    }
  }
</style>
