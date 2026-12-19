// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "./ContactForm";
import MembershipForm from "./MembershipForm";
import * as analytics from "@/lib/analytics";

vi.mock("@/lib/analytics", () => ({
  trackContactFormStarted: vi.fn(),
  trackContactFormSubmitted: vi.fn(),
  trackMembershipFormStarted: vi.fn(),
  trackMembershipFormSubmitted: vi.fn(),
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const fetchMock = vi.fn();
const success = () => new Response(JSON.stringify({ next: "https://formspree.io/thanks" }), {
  status: 200, headers: { "Content-Type": "application/json" },
});

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_FORMSPREE_CONTACT_ID", "testcontact");
  vi.stubEnv("VITE_FORMSPREE_MEMBERSHIP_ID", "testmembership");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const variants = [
  { label: "contact", Component: ContactForm, formName: "Contact Belize Kids", heading: "Thank you", id: "testcontact", started: analytics.trackContactFormStarted, submitted: analytics.trackContactFormSubmitted },
  { label: "membership", Component: MembershipForm, formName: "Monthly membership interest", heading: "Interest received", id: "testmembership", started: analytics.trackMembershipFormStarted, submitted: analytics.trackMembershipFormSubmitted },
] as const;

function fillValid(contact: boolean) {
  fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "  Test  " } });
  fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "  Visitor  " } });
  fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "test@example.com" } });
  if (contact) fireEvent.change(screen.getByLabelText(/nature of inquiry/i), { target: { value: "  A test inquiry about volunteering.  " } });
}

for (const variant of variants) {
  describe(`${variant.label} form`, () => {
    it("rejects empty and whitespace-only required fields without sending", async () => {
      render(<variant.Component />);
      const form = screen.getByRole("form", { name: variant.formName });
      fireEvent.submit(form);
      await screen.findByText("First name is required");
      expect(fetchMock).not.toHaveBeenCalled();
      fillValid(variant.label === "contact");
      fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "   " } });
      fireEvent.submit(form);
      await waitFor(() => expect(screen.getByLabelText(/first name/i).getAttribute("aria-invalid")).toBe("true"));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("brings the first invalid field into view below the fixed header", async () => {
      render(<variant.Component />);
      const firstName = screen.getByLabelText(/first name/i);
      const scroll = vi.fn();
      firstName.scrollIntoView = scroll;
      fireEvent.submit(screen.getByRole("form", { name: variant.formName }));
      await waitFor(() => expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ block: "center" })));
      expect(document.activeElement).toBe(firstName);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid email without sending", async () => {
      render(<variant.Component />);
      fillValid(variant.label === "contact");
      fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "invalid-email" } });
      fireEvent.submit(screen.getByRole("form", { name: variant.formName }));
      await screen.findByText("Please enter a valid email address");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("submits trimmed fields once and focuses the success heading", async () => {
      fetchMock.mockResolvedValue(success());
      render(<variant.Component />);
      const user = userEvent.setup();
      await user.click(screen.getByLabelText(/first name/i));
      await user.click(screen.getByLabelText(/last name/i));
      fillValid(variant.label === "contact");
      fireEvent.submit(screen.getByRole("form", { name: variant.formName }));
      const heading = await screen.findByRole("heading", { name: variant.heading });
      await waitFor(() => expect(document.activeElement).toBe(heading));
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, request] = fetchMock.mock.calls[0];
      expect(url).toBe(`https://formspree.io/f/${variant.id}`);
      expect(request.method).toBe("POST");
      expect(JSON.parse(request.body)).toMatchObject({ "First name": "Test", "Last name": "Visitor", email: "test@example.com", Phone: "" });
      if (variant.label === "contact") expect(JSON.parse(request.body)["Nature of inquiry"]).toBe("A test inquiry about volunteering.");
      expect(variant.started).toHaveBeenCalledTimes(1);
      expect(variant.submitted).toHaveBeenCalledTimes(1);
    });

    it.each(["provider", "offline"])("preserves input after %s failure and allows a successful retry", async (failure) => {
      if (failure === "provider") fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ errors: [{ message: "Please try again shortly." }] }), { status: 503 }));
      else fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      fetchMock.mockResolvedValueOnce(success());
      render(<variant.Component />);
      fillValid(variant.label === "contact");
      const form = screen.getByRole("form", { name: variant.formName });
      fireEvent.submit(form);
      const alert = await screen.findByRole("alert");
      expect(alert.textContent?.trim().length).toBeGreaterThan(0);
      expect((screen.getByLabelText(/^email/i) as HTMLInputElement).value).toBe("test@example.com");
      expect(variant.submitted).not.toHaveBeenCalled();
      fireEvent.submit(form);
      await screen.findByRole("heading", { name: variant.heading });
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(variant.submitted).toHaveBeenCalledTimes(1);
    });

    it("ignores repeated submit events while a request is pending", async () => {
      let resolveRequest!: (response: Response) => void;
      fetchMock.mockImplementation(() => new Promise<Response>((resolve) => { resolveRequest = resolve; }));
      render(<variant.Component />);
      fillValid(variant.label === "contact");
      const form = screen.getByRole("form", { name: variant.formName });
      fireEvent.submit(form);
      fireEvent.submit(form);
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
      expect((screen.getByRole("button", { name: "Sending…" }) as HTMLButtonElement).disabled).toBe(true);
      fireEvent.submit(form);
      resolveRequest(success());
      await screen.findByRole("heading", { name: variant.heading });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("does not send honeypot submissions or record conversions", async () => {
      render(<variant.Component />);
      fillValid(variant.label === "contact");
      fireEvent.change(screen.getByLabelText("Website"), { target: { value: "https://spam.example" } });
      fireEvent.submit(screen.getByRole("form", { name: variant.formName }));
      await screen.findByRole("heading", { name: variant.heading });
      expect(fetchMock).not.toHaveBeenCalled();
      expect(variant.submitted).not.toHaveBeenCalled();
    });
  });
}

it("requires at least 20 characters of contact inquiry after trimming", async () => {
  fetchMock.mockResolvedValue(success());
  render(<ContactForm />);
  fillValid(true);
  const inquiry = screen.getByLabelText(/nature of inquiry/i);
  fireEvent.change(inquiry, { target: { value: `  ${"a".repeat(19)}  ` } });
  fireEvent.submit(screen.getByRole("form", { name: "Contact Belize Kids" }));
  await screen.findByText("Please add a line or two about the nature of your inquiry");
  expect(fetchMock).not.toHaveBeenCalled();
  fireEvent.change(inquiry, { target: { value: "a".repeat(20) } });
  fireEvent.submit(screen.getByRole("form", { name: "Contact Belize Kids" }));
  await screen.findByRole("heading", { name: "Thank you" });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
