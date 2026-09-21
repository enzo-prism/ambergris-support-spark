import { afterEach, describe, expect, it, vi } from "vitest";
import { FORMSPREE_TIMEOUT_MS, getFormspreeEndpoint, submitFormspree } from "./formspree";
import { submitContactForm } from "./contactForm";
import { submitMembershipForm } from "./membershipForm";

const endpoint = "https://formspree.io/f/test123";
const success = () => Response.json({ next: "https://formspree.io/thanks" });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("Formspree endpoint validation", () => {
  it.each(["test123", " test123 ", endpoint])("accepts only an ID or canonical HTTPS endpoint: %s", (value) => {
    expect(getFormspreeEndpoint(value)).toBe(endpoint);
  });
  it.each([undefined, "", "id/extra", "http://formspree.io/f/test123", "https://evil.example/f/test123", "https://formspree.io.evil.example/f/test123", "https://user@formspree.io/f/test123", `${endpoint}?x=1`, `${endpoint}/`, `${endpoint}#fragment`])("rejects invalid endpoint: %s", (value) => {
    expect(getFormspreeEndpoint(value)).toBeNull();
  });
});

describe("Formspree transport", () => {
  it("does not send an unconfigured or non-Formspree request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await submitFormspree(null, {})).toEqual({ status: "unconfigured" });
    expect(await submitFormspree("https://evil.example", {})).toEqual({ status: "unconfigured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("sends JSON and recognizes the official success shape", async () => {
    const fetchMock = vi.fn().mockResolvedValue(success());
    vi.stubGlobal("fetch", fetchMock);
    expect(await submitFormspree(endpoint, { message: "test" })).toEqual({ status: "success" });
    expect(fetchMock).toHaveBeenCalledWith(endpoint, expect.objectContaining({ method: "POST", redirect: "error", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: '{"message":"test"}', signal: expect.any(AbortSignal) }));
  });
  it.each([{}, { ok: true }, null, [], { next: 123 }, { next: "/thanks", error: "Rejected" }, { next: "/thanks", errors: [{ message: "Invalid email" }] }])("never reports success for an invalid or error response %j", async (body) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(body)));
    expect(await submitFormspree(endpoint, {})).toMatchObject({ status: "error" });
  });
  it("rejects a non-JSON 200 response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>challenge</html>")));
    expect(await submitFormspree(endpoint, {})).toMatchObject({ status: "error", message: expect.stringContaining("could not confirm") });
  });
  it.each([400, 422])("gives safe field-specific validation guidance for HTTP %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ errors: [{ field: "email", message: "private-value@example.com is invalid" }] }, { status })));
    expect(await submitFormspree(endpoint, {})).toEqual({ status: "error", message: "Please check your email address and try again." });
  });
  it("rejects HTTP errors even with a success-shaped body", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ next: "/thanks" }, { status: 500 })));
    expect(await submitFormspree(endpoint, {})).toMatchObject({ status: "error" });
  });
  it("gives actionable rate-limit and network errors", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("", { status: 429 })).mockRejectedValueOnce(new TypeError("Network failed"));
    vi.stubGlobal("fetch", fetchMock);
    expect(await submitFormspree(endpoint, {})).toMatchObject({ status: "error", message: expect.stringContaining("wait a few minutes") });
    expect(await submitFormspree(endpoint, {})).toMatchObject({ status: "error", message: expect.stringContaining("Check your connection") });
  });
  it("aborts a hung request after 20 seconds", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn((_url, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    })));
    const pending = submitFormspree(endpoint, {});
    await vi.advanceTimersByTimeAsync(FORMSPREE_TIMEOUT_MS);
    expect(await pending).toMatchObject({ status: "error", message: expect.stringContaining("timed out") });
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("form payloads", () => {
  it("keeps contact and lead-only membership submissions separate, with reply-to and honeypot", async () => {
    vi.stubEnv("VITE_FORMSPREE_CONTACT_ID", "contact123");
    vi.stubEnv("VITE_FORMSPREE_MEMBERSHIP_ID", "member123");
    const fetchMock = vi.fn().mockImplementation(async () => success());
    vi.stubGlobal("fetch", fetchMock);
    const person = Object.freeze({ firstName: "Test", lastName: "Visitor", email: "test@example.com", phone: "" });
    expect(await submitContactForm({ ...person, inquiry: "Volunteering", _gotcha: "" })).toEqual({ status: "success" });
    expect(await submitMembershipForm(person)).toEqual({ status: "success" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://formspree.io/f/contact123");
    expect(fetchMock.mock.calls[1][0]).toBe("https://formspree.io/f/member123");
    const contact = JSON.parse(fetchMock.mock.calls[0][1].body);
    const member = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(contact).toMatchObject({ "First name": "Test", "Last name": "Visitor", email: person.email, Phone: "", _replyto: person.email, "Nature of inquiry": "Volunteering", message: "Volunteering", form_type: "contact", _gotcha: "" });
    expect(member).toMatchObject({ email: person.email, _replyto: person.email, form_type: "membership_interest", _gotcha: "", message: expect.stringContaining("no payment or recurring donation") });
    expect(member.source).toBeTruthy();
    expect(contact.source).toBeTruthy();
  });
});
