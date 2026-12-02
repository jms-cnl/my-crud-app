"use client";

import { useState } from "react";
import { validate, type RegistrantInput, type Errors } from "@/lib/validation";

const empty: RegistrantInput = {
  name: "",
  address: "",
  email: "",
  contact_number: "",
};

export default function UserPage() {
  const [form, setForm] = useState<RegistrantInput>(empty);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const errors: Errors = validate(form);
  const valid = Object.keys(errors).length === 0;

  const fields = [
    { key: "name", label: "Full Name", type: "text", placeholder: "Juan Dela Cruz" },
    { key: "address", label: "Address", type: "text", placeholder: "123 Street, City" },
    { key: "email", label: "Email Address", type: "email", placeholder: "juan@email.com" },
    { key: "contact_number", label: "Contact Number", type: "tel", placeholder: "09123456789" },
  ] as const;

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
      const j = await res.json();
      setServerError(j.error || "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-100 flex items-center justify-center p-4">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-5"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Registration</h1>
          <p className="text-sm text-slate-500">Please fill in your details.</p>
        </div>

        {fields.map((f) => {
          const showError = touched[f.key] && errors[f.key];
          const ok = touched[f.key] && !errors[f.key];
          return (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {f.label}
              </label>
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
                className={`w-full rounded-lg border px-3 py-2 text-slate-900 outline-none focus:ring-2 ${
                  showError
                    ? "border-red-500 focus:ring-red-200"
                    : ok
                    ? "border-green-500 focus:ring-green-200"
                    : "border-slate-300 focus:ring-blue-200"
                }`}
              />
              {showError && (
                <p className="text-xs text-red-600 mt-1">{errors[f.key]}</p>
              )}
              {ok && <p className="text-xs text-green-600 mt-1">Looks good ✓</p>}
            </div>
          );
        })}

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {status === "sending" ? "Submitting..." : "Submit"}
        </button>

        {status === "done" && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Submitted successfully!
          </p>
        )}
        {status === "error" && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {serverError}
          </p>
        )}
      </form>
    </main>
  );
}