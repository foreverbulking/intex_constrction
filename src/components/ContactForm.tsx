import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ArrowLeft, Check, Copy, Mail, Phone } from "lucide-react";

type Group = { id: string; name: string; summary: string; services: string[] };

type Props = {
  groups: Group[];
  endpoint: string;
  turnstileSiteKey: string;
  email: string;
  phone: { display: string; tel: string };
  stepOneHeading?: string;
};

type Turnstile = { render(element: HTMLElement, options: { sitekey: string }): string };
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const STEPS = ["Type of work", "Service", "Your details"];
const OTHER = "Something else";

// Three-step quote request. With an endpoint it posts there (with a Turnstile token when a site key is set) and falls
// back to the visitor's mail app if that fails; without one it opens the mail app with the request filled in and shows
// the message to copy or resend.
export default function ContactForm({ groups, endpoint, turnstileSiteKey, email, phone, stepOneHeading = "What kind of work is it?" }: Props) {
  const [step, setStep] = useState(0);
  const [groupId, setGroupId] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState<{ subject: string; body: string; href: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const turnstileRendered = useRef(false);
  const firstRender = useRef(true);
  const group = groups.find((g) => g.id === groupId);

  // Preselect the type of work from links like /contact?type=commercial
  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    if (groups.some((g) => g.id === type)) {
      setGroupId(type!);
      setStep(1);
    }
  }, [groups]);

  // Move focus to the new step's heading so screen readers announce it
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, message, sent]);

  // The Turnstile check starts when the details step first opens, so it is usually done before the visitor submits
  useEffect(() => {
    if (step !== 2 || !endpoint || !turnstileSiteKey || turnstileRendered.current) return;
    turnstileRendered.current = true;
    loadTurnstile().then(
      (turnstile) => turnstileRef.current && turnstile.render(turnstileRef.current, { sitekey: turnstileSiteKey }),
      () => {},
    );
  }, [step, endpoint, turnstileSiteKey]);

  // A mouse or touch pick advances straight away; keyboard users move with arrows and confirm with Continue
  const advanceOnPointer = (event: MouseEvent, next: number) => {
    if (event.detail > 0) setStep(next);
  };

  // The request as an email the visitor can send themselves
  const compose = (data: FormData) => {
    const subject = `Quote request: ${data.get("service")}`;
    const body = [
      `Type of work: ${group?.name ?? ""}`,
      `Service: ${data.get("service")}`,
      "",
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      `Email: ${data.get("email")}`,
      `Property address: ${data.get("address")}`,
      "",
      String(data.get("message") || ""),
    ].join("\n");
    return { subject, body, href: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!endpoint) {
      const composed = compose(data);
      setMessage(composed);
      window.location.href = composed.href;
      return;
    }
    setSending(true);
    const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } }).catch(() => null);
    const result = response && ((await response.json().catch(() => null)) as { ok?: boolean } | null);
    setSending(false);
    if (result?.ok) setSent(true);
    else setMessage(compose(data));
  };

  if (sent) {
    return (
      <div className="py-2">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold text-brand outline-none">
          Request sent.
        </h2>
        <p className="mt-3 max-w-lg text-lg leading-relaxed text-ink-soft">
          Thanks. We will reply to the email address you gave, or call{" "}
          <a href={`tel:${phone.tel}`} className="font-semibold text-brand underline tabular-nums">
            {phone.display}
          </a>{" "}
          if it is urgent.
        </p>
      </div>
    );
  }

  // Without an endpoint nothing is sent from the page, so show the message for the visitor to send themselves
  if (message) {
    const text = `To: ${email}\nSubject: ${message.subject}\n\n${message.body}`;
    return (
      <div className="py-2">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold text-brand outline-none">
          {endpoint ? "Your request was not sent." : "Send your request by email."}
        </h2>
        <p className="mt-3 max-w-lg text-lg leading-relaxed text-ink-soft">
          {endpoint ? "Something went wrong on our side. Copy this message and send it to " : "Your email app should open with this message. If it did not, copy it and send it to "}
          <a href={`mailto:${email}`} className="font-semibold break-all text-brand underline">
            {email}
          </a>
          , or call us.
        </p>
        <pre className="mt-6 max-h-72 overflow-auto rounded-2xl bg-paper p-5 font-sans text-base leading-relaxed whitespace-pre-wrap text-ink ring-1 ring-line">
          {text}
        </pre>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}
          >
            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {copied ? "Copied" : "Copy message"}
          </button>
          <a href={message.href} className="btn btn-ghost-dark">
            <Mail size={18} aria-hidden="true" /> Open email app
          </a>
          <a href={`tel:${phone.tel}`} className="btn btn-ghost-dark tabular-nums">
            <Phone size={18} aria-hidden="true" /> Call {phone.display}
          </a>
        </div>
        <p role="status" className="sr-only">
          {copied ? "Message copied" : ""}
        </p>
      </div>
    );
  }

  return (
    <form method="POST" action={endpoint || undefined} onSubmit={submit}>
      {/* Hidden from people; bots that fill it are dropped by the form endpoint */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <ol className="mb-10 grid grid-cols-3 gap-3">
        {STEPS.map((label, index) => (
          <li key={label} aria-current={index === step ? "step" : undefined}>
            <span className={`block h-1 rounded-full transition-colors duration-500 ${index <= step ? "bg-accent" : "bg-line"}`} />
            <span className={`mt-2 block text-sm ${index === step ? "font-semibold text-brand" : "text-ink-soft"}`}>{label}</span>
          </li>
        ))}
      </ol>
      <input type="hidden" name="serviceType" value={group?.name ?? ""} />

      <fieldset hidden={step !== 0}>
        <legend className="contents">
          <h2 ref={step === 0 ? headingRef : undefined} tabIndex={-1} className="text-2xl font-semibold text-brand outline-none sm:text-3xl">
            {stepOneHeading}
          </h2>
        </legend>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {groups.map((g) => (
            <label key={g.id} className="choice" onClick={(event) => advanceOnPointer(event, 1)}>
              <input
                type="radio"
                name="groupId"
                value={g.id}
                checked={groupId === g.id}
                onChange={() => {
                  setGroupId(g.id);
                  setService("");
                }}
                className="sr-only"
              />
              <span className="block text-lg font-semibold text-brand">{g.name}</span>
              <span className="mt-1 block text-ink-soft">{g.summary}</span>
            </label>
          ))}
        </div>
        <div className="mt-8 flex justify-end">
          <button type="button" className="btn btn-primary" disabled={!groupId} onClick={() => setStep(1)}>
            Continue
          </button>
        </div>
      </fieldset>

      <fieldset hidden={step !== 1}>
        <legend className="contents">
          <h2 ref={step === 1 ? headingRef : undefined} tabIndex={-1} className="text-2xl font-semibold text-brand outline-none sm:text-3xl">
            What do you need done?
          </h2>
        </legend>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          {[...(group?.services ?? []), OTHER].map((name) => (
            <label key={name} className="choice flex items-center gap-3 py-3.5" onClick={(event) => advanceOnPointer(event, 2)}>
              <input type="radio" name="service" value={name} checked={service === name} onChange={() => setService(name)} className="sr-only" required />
              <Check size={18} aria-hidden="true" className="choice-check shrink-0 text-accent" />
              <span className="font-medium text-brand">{name}</span>
            </label>
          ))}
        </div>
        <div className="mt-8 flex items-center justify-between">
          <BackButton onClick={() => setStep(0)} />
          <button type="button" className="btn btn-primary" disabled={!service} onClick={() => setStep(2)}>
            Continue
          </button>
        </div>
      </fieldset>

      <fieldset hidden={step !== 2}>
        <legend className="contents">
          <h2 ref={step === 2 ? headingRef : undefined} tabIndex={-1} className="text-2xl font-semibold text-brand outline-none sm:text-3xl">
            Where should we send the quote?
          </h2>
        </legend>
        <p className="mt-2 text-ink-soft">
          {group?.name} · {service}
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Full name" name="name" autoComplete="name" required={step === 2} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" pattern="[0-9+\(\)\-. ]{7,}" required={step === 2} />
          <Field label="Email" name="email" type="email" autoComplete="email" required={step === 2} />
          <Field label="Property address" name="address" autoComplete="street-address" required={step === 2} />
          <div className="sm:col-span-2">
            <label htmlFor="message" className="mb-2 block font-medium text-brand">
              Anything else we should know? <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <textarea id="message" name="message" rows={4} className="field resize-y" />
          </div>
        </div>
        {endpoint && turnstileSiteKey && <div ref={turnstileRef} className="mt-6 min-h-[65px]" />}
        <div className="mt-8 flex items-center justify-between">
          <BackButton onClick={() => setStep(1)} />
          <button type="submit" className="btn btn-primary min-h-14 px-8 text-base" disabled={sending}>
            {sending ? "Sending…" : "Send request"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

type FieldProps = { label: string; name: string; type?: string; autoComplete: string; pattern?: string; required: boolean };

function Field({ label, name, type = "text", autoComplete, pattern, required }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium text-brand">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        inputMode={type === "tel" ? "tel" : undefined}
        autoComplete={autoComplete}
        pattern={pattern}
        title={pattern ? "Digits, spaces and + ( ) - . only" : undefined}
        required={required}
        className="field"
      />
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-ink-soft hover:text-brand">
      <ArrowLeft size={16} aria-hidden="true" /> Back
    </button>
  );
}

let turnstileScript: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  turnstileScript ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not load")));
    script.onerror = reject;
    document.head.append(script);
  });
  return turnstileScript;
}
