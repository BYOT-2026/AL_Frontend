/** Modal overlay and panel (see `dialog.tsx`). */
export const Z_LAYER_DIALOG_CLASS = "z-[70]";

/**
 * Portaled lists and panels (popover, select, combobox, menu).
 * Must stay above {@link Z_LAYER_DIALOG_CLASS} so fields work inside modals.
 */
export const Z_LAYER_FLOATING_CLASS = "z-[80]";

/** Second modal on top of another (e.g. image crop while a form dialog is open). */
export const Z_LAYER_NESTED_DIALOG_CLASS = "z-[80]";