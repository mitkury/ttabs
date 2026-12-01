# Sizing rows and columns

Rows divide their grid’s height. Columns divide their row’s width. A saved
size has a numeric `value` and a `unit` of either `px` or `%`.

The layout reserves space for fixed sizes first. If their sum exceeds the
container, it scales them down proportionally. Percentage sizes share the
remaining pixels according to their weights. For example, in a 980-pixel row,
columns set to `40%`, `180px`, and `60%` render at 320, 180, and 480 pixels.
Zero percentage weights take no space. When every size is fixed, unallocated
space stays empty.

Omit the size argument to give a new row or column a percentage size. Existing
percentage panes share the remaining weight proportionally. An explicit size
keeps its unit when the window changes size.

Drag a divider with a mouse, pen, or touch, or focus it and use the arrow keys
to move it by 10 pixels. A divider transfers space between its two neighbors.
Dragging can shrink a pane to 50 pixels. A pane that starts smaller can grow
from its current size. Other panes keep their visible sizes during the drag.
If all flexible panes have zero weight and some space is unused, opening one
by dragging saves its new width or height in pixels.
