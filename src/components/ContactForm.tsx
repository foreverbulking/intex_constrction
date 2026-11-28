import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ArrowLeft, Check, Copy, Mail, Phone } from "lucide-react";

type Group = { id: string; name: string; summary: string; services: string[] };

type Props = {
  groups: Group[];
  endpoint: string;
  email: string;
  phone: { display: string; tel: string };
  stepOneHeading?: string;
};

const STEPS = ["Type of work", "Service", "Your details"];
const OTHER = "Something else";

// Three-step quote request. The fields are one native form: with an endpoint it posts there, without one it
// opens the visitor's mail app with the request filled in and shows the message to copy or resend.
export default function ContactForm({ groups, endpoint, email, phone, stepOneHeading = "What kind of work is it?" }: Props) {
  const [step, setStep] = useState(0);
  const [groupId, setGroupId] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState<{ subject: string; body: string; href: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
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
  }, [step, message]);

  // A mouse or touch pick advances straight away; keyboard users move with arrows and confirm with Continue
  const advanceOnPointer = (event: MouseEvent, next: number) => {
    if (event.detail > 0) setStep(next);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (endpoint) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget);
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
    const composed = { subject, body, href: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
    setMessage(composed);
    window.location.href = composed.href;
  };

  // Without an endpoint nothing is sent from the page, so show the message for the visitor to send themselves
  if (message) {
    const text = `To: ${email}\nSubject: ${message.subject}\n\n${message.body}`;
    return (
      <div className="py-2">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold text-brand outline-none">
          Send your request by email.
        </h2>
        <p className="mt-3 max-w-lg text-lg leading-relaxed text-ink-soft">
          Your email app should open with this message. If it did not, copy it and send it to{" "}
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
        <div className="mt-8 flex items-center justify-between">
          <BackButton onClick={() => setStep(1)} />
          <button type="submit" className="btn btn-primary min-h-14 px-8 text-base">
            Send request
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
