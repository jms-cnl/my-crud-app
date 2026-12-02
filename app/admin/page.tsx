"use client";

import { useEffect, useMemo, useState } from "react";
import { validate, type RegistrantInput, type Errors } from "@/lib/validation";

type Row = RegistrantInput & { id: string; created_at: string };

const empty: RegistrantInput = {
  name: "",
  address: "",
  email: "",
  contact_number: "",
  birthday: "",
};

const fields = [
  { key: "name", label: "Full name", type: "text", placeholder: "Juan Dela Cruz" },
  { key: "address", label: "Address", type: "text", placeholder: "123 Rizal St, Manila" },
  { key: "email", label: "Email address", type: "email", placeholder: "juan@email.com" },
  { key: "contact_number", label: "Contact number", type: "tel", placeholder: "0917 123 4567" },
  { key: "birthday", label: "Birthday (admin only)", type: "date", placeholder: "" },
] as const;

const tints = ["bg-indigo-100 text-indigo-700", "bg-teal-100 text-teal-700", "bg-rose-100 text-rose-700", "bg-amber-100 text-amber-800", "bg-sky-100 text-sky-700"];

function initials(n: string) {
  return n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

function age(b?: string | null) {
  if (!b) return null;
  const d = new Date(b);
  const t = new Date();
  let a = t.getFullYear() - d.getFullYear();
  if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) a--;
  return a;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [form, setForm] = useState<RegistrantInput>(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "complete" | "missing">("all");
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [toast, setToast] = useState("");

  const errors: Errors = validate(form, true);
  const valid = Object.keys(errors).length === 0;

  function notify(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  }

  async function load() {
    const res = await fetch("/api/registrants");
    if (res.status === 401) return setAuthed(false);
    setRows(await res.json());
    setAuthed(true);
  }

  useEffect(() => {
    load();
  }, []);

  async function doLogin(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...login, mode: "login" }),
    });
    if (!res.ok) return setLoginError((await res.json()).error || "Login failed.");
    setLoginError("");
    load();
  }

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthed(false);
    setRows([]);
  }

  function openNew() {
    setForm(empty);
    setEditId(null);
    setTouched({});
    setServerError("");
    setOpen(true);
  }

  function openEdit(r: Row) {
    setForm({
      name: r.name,
      address: r.address,
      email: r.email,
      contact_number: r.contact_number,
      birthday: r.birthday ?? "",
    });
    setEditId(r.id);
    setTouched({});
    setServerError("");
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, address: true, email: true, contact_number: true, birthday: true });
    if (!valid) return;
    const res = await fetch(editId ? `/api/registrants/${editId}` : "/api/registrants", {
      method: editId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return setServerError(j.error || "Failed to save.");
    }
    setOpen(false);
    notify(editId ? "Record updated" : "Record added");
    load();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    await fetch(`/api/registrants/${toDelete.id}`, { method: "DELETE" });
    setToDelete(null);
    notify("Record deleted");
    load();
  }

  const complete = rows.filter((r) => r.birthday).length;
  const missing = rows.length - complete;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "complete" && !r.birthday) return false;
      if (filter === "missing" && r.birthday) return false;
      if (!q) return true;
      return [r.name, r.email, r.contact_number, r.address].some((v) => v.toLowerCase().includes(q));
    });
  }, [rows, query, filter]);

  if (authed === null) return <main className="p-10 text-stone-500">Loading...</main>;

  if (!authed)
    return (
      <main className="flex flex-1 items-center justify-center p-5">
        <form onSubmit={doLogin} className="w-full max-w-sm space-y-4 rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">Admin sign in</h1>
            <p className="text-sm text-stone-500">Authorized staff only.</p>
          </div>
          <input
            type="email"
            placeholder="Email"
            value={login.email}
            onChange={(e) => setLogin({ ...login, email: e.target.value })}
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-stone-900 outline-none focus:ring-4 focus:ring-indigo-100"
          />
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              placeholder="Password"
              value={login.password}
              onChange={(e) => setLogin({ ...login, password: e.target.value })}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 pr-16 text-stone-900 outline-none focus:ring-4 focus:ring-indigo-100"
            />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600">
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          {loginError && <p className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-700">{loginError}</p>}
          <button className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">Sign in</button>
        </form>
      </main>
    );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">Admin console</h1>
          <p className="text-stone-500">Review registrations and complete the required birthday field.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={openNew} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm hover:bg-indigo-700">+ Add record</button>
          <button onClick={logout} className="rounded-xl border border-stone-300 px-5 py-2.5 font-medium text-stone-600 hover:bg-stone-100">Sign out</button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: "Total records", value: rows.length, c: "text-stone-900" },
          { label: "Complete", value: complete, c: "text-emerald-600" },
          { label: "Missing birthday", value: missing, c: "text-amber-600" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-stone-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">{s.label}</p>
            <p className={`mt-1 text-3xl font-extrabold ${s.c}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 p-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, number or address..."
            className="min-w-60 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 outline-none focus:ring-4 focus:ring-indigo-100"
          />
          <div className="flex gap-1 rounded-full bg-stone-100 p-1 text-sm">
            {([["all", "All"], ["complete", "Complete"], ["missing", "Missing birthday"]] as const).map(([k, l]) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-full px-3.5 py-1.5 font-medium ${filter === k ? "bg-indigo-600 text-white" : "text-stone-600"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <ul>
          {shown.map((r, i) => {
            const a = age(r.birthday);
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-4 border-b border-stone-100 p-4 last:border-0">
                <span className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold ${tints[i % tints.length]}`}>
                  {initials(r.name)}
                </span>
                <div className="min-w-56 flex-1">
                  <p className="font-semibold text-stone-900">{r.name}</p>
                  <p className="text-sm text-stone-500">
                    <a href={`tel:${r.contact_number}`} className="hover:text-indigo-600">{r.contact_number}</a> ·{" "}
                    <a href={`mailto:${r.email}`} className="hover:text-indigo-600">{r.email}</a>
                  </p>
                  <p className="text-sm text-stone-400">{r.address}</p>
                </div>
                <div className="w-40">
                  {r.birthday ? (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {r.birthday} · {a} yrs
                    </span>
                  ) : (
                    <button onClick={() => openEdit(r)} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200">
                      Missing · Add birthday
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(r)} className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100">Edit</button>
                  <button onClick={() => setToDelete(r)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50">Delete</button>
                </div>
              </li>
            );
          })}
          {shown.length === 0 && (
            <li className="p-10 text-center text-stone-400">
              {rows.length === 0 ? "No records yet." : "No records match your search or filter."}
            </li>
          )}
        </ul>
        <p className="border-t border-stone-200 p-3 text-center text-xs text-stone-400">
          Showing {shown.length} of {rows.length} records
        </p>
      </div>

      {open && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-900/50 p-4">
          <form onSubmit={save} noValidate className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl">
            <h2 className="text-xl font-bold text-stone-900">{editId ? "Edit record" : "Add record"}</h2>
            {fields.map((f) => {
              const bad = touched[f.key] && errors[f.key];
              const ok = touched[f.key] && !errors[f.key];
              return (
                <div key={f.key}>
                  <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                    {f.label} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key] ?? ""}
                    onChange={(e) => {
                      setForm({ ...form, [f.key]: e.target.value });
                      setTouched({ ...touched, [f.key]: true });
                    }}
                    className={`w-full rounded-xl border bg-stone-50 px-4 py-2.5 text-stone-900 outline-none focus:ring-4 ${
                      bad ? "border-rose-400 focus:ring-rose-100" : ok ? "border-emerald-400 focus:ring-emerald-100" : "border-stone-300 focus:ring-indigo-100"
                    }`}
                  />
                  {bad && <p className="mt-1 text-xs font-medium text-rose-600">Not valid: {errors[f.key]}</p>}
                  {ok && <p className="mt-1 text-xs font-medium text-emerald-600">Valid</p>}
                </div>
              );
            })}
            {serverError && <p className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-700">{serverError}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-stone-300 px-5 py-2.5 text-stone-600">Cancel</button>
              <button className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700">Save</button>
            </div>
          </form>
        </div>
      )}

      {toDelete && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-stone-900/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
            <h2 className="text-lg font-bold text-stone-900">Delete this record?</h2>
            <p className="mt-2 text-sm text-stone-600">
              <b>{toDelete.name}</b> will be permanently removed.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setToDelete(null)} className="rounded-xl border border-stone-300 px-5 py-2.5 text-stone-600">Cancel</button>
              <button onClick={confirmDelete} className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white hover:bg-rose-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </main>
  );
}
