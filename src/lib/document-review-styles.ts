/**
 * Read-only document screens disable inputs for interaction but must keep
 * full foreground contrast (avoid default `disabled:opacity-50` in dark mode).
 */
export const DOCUMENT_REVIEW_FIELDSET_CLASS =
  "opacity-100 disabled:opacity-100 [&_input:disabled]:!opacity-100 [&_input:disabled]:bg-transparent [&_input:disabled]:text-foreground dark:[&_input:disabled]:bg-transparent [&_textarea:disabled]:!opacity-100 [&_textarea:disabled]:bg-transparent [&_textarea:disabled]:text-foreground dark:[&_textarea:disabled]:bg-transparent [&_button:disabled]:!opacity-100 [&_button:disabled]:text-foreground [&_label]:!opacity-100 [&_[data-slot=field-label]]:!opacity-100 [&_[role=combobox]]:!opacity-100 [&_[role=combobox]]:text-foreground [&_[data-slot=input-group]]:!opacity-100 [&_[data-slot=input-group]:has(:disabled)]:!opacity-100 [&_[data-slot=input-group]:has(:disabled)]:bg-transparent dark:[&_[data-slot=input-group]:has(:disabled)]:bg-transparent [&_[data-slot=input-group-control]:disabled]:!opacity-100 [&_[data-slot=input-group-control]:disabled]:text-foreground [&_[data-slot=input-group-addon]]:!opacity-100";

/** Submitted document details — matches enquiry and quotation readonly inputs. */
export const DOCUMENT_DETAILS_READONLY_INPUT_CLASS =
  "h-8 cursor-text select-text bg-muted/40 text-foreground read-only:focus-visible:ring-3";