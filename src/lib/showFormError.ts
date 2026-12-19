import type { BaseSyntheticEvent } from "react";

// Wait for validation messages to render before positioning the first field
// and its label below the fixed navigation.
export function showFormError(_errors: unknown, event?: BaseSyntheticEvent) {
  const form = event?.target;
  if (!(form instanceof HTMLFormElement)) return;
  requestAnimationFrame(() => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    field?.scrollIntoView?.({ block: "center", behavior: "instant" });
  });
}
