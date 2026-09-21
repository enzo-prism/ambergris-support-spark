import { getFormspreeEndpoint, submitFormspree, type FormspreeSubmitResult } from "./formspree";

export type ContactFormPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  inquiry: string;
  _gotcha?: string;
};

export type ContactSubmitResult = FormspreeSubmitResult;

export function getContactFormEndpoint(
  rawId: string | undefined = import.meta.env.VITE_FORMSPREE_CONTACT_ID,
): string | null {
  return getFormspreeEndpoint(rawId);
}

export async function submitContactForm(payload: ContactFormPayload): Promise<ContactSubmitResult> {
  return submitFormspree(getContactFormEndpoint(), {
    "First name": payload.firstName,
    "Last name": payload.lastName,
    email: payload.email,
    Phone: payload.phone,
    "Nature of inquiry": payload.inquiry,
    message: payload.inquiry,
    _replyto: payload.email,
    _subject: "Belize Kids website inquiry",
    form_type: "contact",
    source: "Belize Kids website contact form",
    _gotcha: payload._gotcha ?? "",
  });
}
