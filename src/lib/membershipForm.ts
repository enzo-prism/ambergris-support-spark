import { getFormspreeEndpoint, submitFormspree, type FormspreeSubmitResult } from "./formspree";

export type MembershipFormPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  _gotcha?: string;
};

export type MembershipSubmitResult = FormspreeSubmitResult;

export function getMembershipFormEndpoint(
  rawId: string | undefined = import.meta.env.VITE_FORMSPREE_MEMBERSHIP_ID,
): string | null {
  return getFormspreeEndpoint(rawId);
}

export async function submitMembershipForm(payload: MembershipFormPayload): Promise<MembershipSubmitResult> {
  return submitFormspree(getMembershipFormEndpoint(), {
    "First name": payload.firstName,
    "Last name": payload.lastName,
    email: payload.email,
    Phone: payload.phone,
    message: "Please contact me about monthly membership. This is an interest request only; no payment or recurring donation has been created.",
    _replyto: payload.email,
    _subject: "Belize Kids monthly membership interest",
    form_type: "membership_interest",
    source: "Belize Kids website monthly investment form",
    _gotcha: payload._gotcha ?? "",
  });
}
