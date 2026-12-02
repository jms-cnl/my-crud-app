"use client";

import { useState } from "react";
import { validate, type RegistrantInput, type Errors } from "@/lib/validation";

const empty: RegistrantInput = {
  name: "",
  address: "",
  email: "",
  contact_number: "",
};

const fields = [
  { key: "name", label: "Full name", type: "text", placeholder: "Juan Dela Cruz", hint: "Letters, spaces, hyphens and periods only." },
  { key: "address", label: "Home address", type: "text", placeholder: "123 Rizal St, Manila", hint: "Street, barangay and city." },
  { key: "email", label: "Email address", type: "email", placeholder: "juan@email.com", hint: "Format: name@domain.com" },
  { key: "contact_number", label: "Contact number", type: "tel", placeholder: "0917 123 4567", hint: "Digits, + , - or spaces (7 to 15 characters)." },
] as const;

export default function UserPage() {
  const [form, setForm] = useState<RegistrantInput>(empty);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const errors: Errors = validate(form);
  const valid = Object.keys(errors).length === 0;
  const ready = fields.filter((f) => form[f.key].trim() && !errors[f.key]).length;

  function clear() {
    setForm(empty);
    setTouched({});
    setStatus("idle");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, address: true, email: true, contact_number: true });
    if (!valid) return;
    setStatus("sending");
    const res = await fetch("/api/registrants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setStatus("done");
      setForm(empty);
      setTouched({});
    } else {
      const j = await res.json().catch(() => ({}));
      setServerError(j.error || "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 gap-8 px-5 py-10 lg:grid-cols-[1fr_1.4fr]">
      <section className="space-y-5">
        <p className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
          Public form
        </p>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-stone-900">
          Join the directory in under a minute.
        </h1>
        <p className="text-stone-600">
          Fill in your details. Every field is checked as you type, so you know right away if
          something needs fixing.
        </p>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Birthday is not needed here</p>
          <p className="mt-1">The admin team records birthdays after reviewing your entry.</p>
        </div>
        <ul className="space-y-2 text-sm text-stone-600">
          <li className="flex gap-2"><span className="text-emerald-600">✓</span> Instant valid / not valid feedback</li>
          <li className="flex gap-2"><span className="text-emerald-600">✓</span> Your entry goes straight to the admin console</li>
        </ul>
      </section>

      <form onSubmit={submit} noValidate className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Your details</h2>
            <p className="text-sm text-stone-500">All fields are required.</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-stone-500">{ready}/4 valid</p>
            <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${(ready / 4) * 100}%` }} />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {fields.map((f) => {
            const showError = touched[f.key] && errors[f.key];
            const ok = touched[f.key] && !errors[f.key];
            return (
              <div key={f.key}>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">{f.label}</label>
                <div className="relative">
                  <input
                    type={f.type}
                    value={form[f.key]}
                    placeholder={f.placeholder}
                    onChange={(e) => {
                      setForm({ ...form, [f.key]: e.target.value });
                      setTouched({ ...touched, [f.key]: true });
                      setStatus("idle");
                    }}
                    onBlur={() => setTouched({ ...touched, [f.key]: true })}
                    className={`w-full rounded-xl border bg-stone-50 px-4 py-3 pr-10 text-stone-900 outline-none transition focus:bg-white focus:ring-4 ${
                      showError
                        ? "border-rose-400 focus:ring-rose-100"
                        : ok
                        ? "border-emerald-400 focus:ring-emerald-100"
                        : "border-stone-300 focus:border-indigo-400 focus:ring-indigo-100"
                    }`}
                  />
                  {ok && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600">✓</span>}
                  {showError && <span className="absolute right-3 top-1/2 -translate-y-1/2 font-bold text-rose-500">!</span>}
                </div>
                {showError ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-600">Not valid: {errors[f.key]}</p>
                ) : ok ? (
                  <p className="mt-1.5 text-xs font-medium text-emerald-600">Valid</p>
                ) : (
                  <p className="mt-1.5 text-xs text-stone-400">{f.hint}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex gap-3">
          <button
            type="submit"
            disabled={status === "sending"}
            className="flex-1 rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {status === "sending" ? "Submitting..." : "Submit registration"}
          </button>
          <button type="button" onClick={clear} className="rounded-xl border border-stone-300 px-5 py-3 font-medium text-stone-600 hover:bg-stone-100">
            Clear
          </button>
        </div>

        {status === "done" && (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">Submitted successfully!</p>
        )}
        {status === "error" && (
          <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{serverError}</p>
        )}
      </form>
    </main>
  );
}
