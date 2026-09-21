export type FormspreeSubmitResult =
  | { status: "success" }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

export const FORMSPREE_TIMEOUT_MS = 20_000;

export function getFormspreeEndpoint(rawId: string | undefined): string | null {
  const value = rawId?.trim();
  if (!value) return null;
  if (/^[A-Za-z0-9]+$/.test(value)) return `https://formspree.io/f/${value}`;
  return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(value) ? value : null;
}

const failure = (message: string): FormspreeSubmitResult => ({ status: "error", message });

export async function submitFormspree(
  endpoint: string | null,
  payload: Record<string, string>,
): Promise<FormspreeSubmitResult> {
  if (!endpoint || getFormspreeEndpoint(endpoint) !== endpoint) {
    return { status: "unconfigured" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FORMSPREE_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
      redirect: "error",
    });
    if (response.status === 429) {
      return failure("Too many requests. Please wait a few minutes and try again.");
    }
    const data: unknown = await response.json();
    const body = data && typeof data === "object" && !Array.isArray(data)
      ? data as Record<string, unknown>
      : null;
    if ((response.status === 400 || response.status === 422) && body) {
      const validationErrors = Array.isArray(body.errors) ? body.errors : [];
      const fields = validationErrors.flatMap((item: unknown) => {
        if (!item || typeof item !== "object") return [];
        const issue = item as Record<string, unknown>;
        // Only echo known field labels, never arbitrary provider content or entered values.
        const labels: Record<string, string> = {
          email: "email address", "First name": "first name", "Last name": "last name",
          Phone: "phone number", message: "message", "Nature of inquiry": "inquiry",
        };
        return typeof issue.field === "string" && Object.prototype.hasOwnProperty.call(labels, issue.field)
          ? [labels[issue.field]] : [];
      });
      const message = fields.length
        ? `Please check your ${[...new Set(fields)].join(", ")} and try again.`
        : "Please check the required fields and email address, then try again. If the problem continues, use the alternative contact option.";
      return failure(message.slice(0, 300));
    }
    if (!response.ok || !body || "error" in body || "errors" in body) {
      return failure("The form service could not accept your submission. Please try again or use the alternative contact option.");
    }
    // Formspree's official core client identifies its AJAX success response by `next`.
    // Never follow the provider's redirect or treat a generic 200 HTML response as success.
    if (typeof body.next !== "string") {
      return failure("We could not confirm your submission. Please try again or use the alternative contact option.");
    }
    return { status: "success" };
  } catch (error) {
    if (controller.signal.aborted) {
      return failure("The request timed out. We could not confirm your submission. Please try again or use the alternative contact option.");
    }
    if (error instanceof SyntaxError) {
      return failure("We could not confirm your submission. Please try again or use the alternative contact option.");
    }
    return failure("We could not connect to the form service. Check your connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
}
