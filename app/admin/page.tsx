"use client";

import { useEffect, useState } from "react";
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
  { key: "name", label: "Full Name", type: "text" },
  { key: "address", label: "Address", type: "text" },
  { key: "email", label: "Email Address", type: "email" },
  { key: "contact_number", label: "Contact Number", type: "tel" },
  { key: "birthday", label: "Birthday", type: "date" },
] as const;

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [form, setForm] = useState<RegistrantInput>(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState("");

  const errors: Errors = validate(form, true);
  const valid = Object.keys(errors).length === 0;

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
    if (!res.ok) return setLoginError((await res.json()).error);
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
    const res = await fetch(
      editId ? `/api/registrants/${editId}` : "/api/registrants",
      {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }
    );
    if (!res.ok) {
      const j = await res.json();
      return setServerError(j.error || "Failed to save.");
    }
    setOpen(false);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this record?")) return;
    await fetch(`/api/registrants/${id}`, { method: "DELETE" });
    load();
  }

  function age(b?: string | null) {
    if (!b) return "-";
    const d = new Date(b);
    const t = new Date();
    let a = t.getFullYear() - d.getFullYear();
    if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) a--;
    return a;
  }

  if (authed === null)
    return <main className="p-10 text-slate-500">Loading...</main>;

  if (!authed)
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={doLogin} className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8 space-y-4">
          <h1 className="text-2xl font-bold text-slate-800">Admin Login</h1>
          <input
            type="email"
            placeholder="Email"
            value={login.email}
            onChange={(e) => setLogin({ ...login, email: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
          />
          <input
            type="password"
            placeholder="Password"
            value={login.password}
            onChange={(e) => setLogin({ ...login, password: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
          />
          {loginError && <p className="text-sm text-red-600">{loginError}</p>}
          <button className="w-full rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700">
            Login
          </button>
        </form>
      </main>
    );

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
          <div className="flex gap-2">
            <button onClick={openNew} className="rounded-lg bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700">
              + Add Record
            </button>
            <button onClick={logout} className="rounded-lg bg-slate-200 px-4 py-2 text-slate-700 hover:bg-slate-300">
              Logout
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl bg-white shadow">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Address</th>
                <th className="p-3">Email</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Birthday</th>
                <th className="p-3">Age</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="p-3">{r.name}</td>
                  <td className="p-3">{r.address}</td>
                  <td className="p-3">{r.email}</td>
                  <td className="p-3">{r.contact_number}</td>
                  <td className="p-3">{r.birthday ?? <span className="text-amber-600">Missing</span>}</td>
                  <td className="p-3">{age(r.birthday)}</td>
                  <td className="p-3 space-x-3">
                    <button onClick={() => openEdit(r)} className="text-blue-600 hover:underline">Edit</button>
                    <button onClick={() => remove(r.id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">No records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={save} noValidate className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-800">
              {editId ? "Edit Record" : "Add Record"}
            </h2>
            {fields.map((f) => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-slate-700 mb-1">{f.label}</label>
                <input
                  type={f.type}
                  value={form[f.key] ?? ""}
                  onChange={(e) => {
                    setForm({ ...form, [f.key]: e.target.value });
                    setTouched({ ...touched, [f.key]: true });
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-slate-900 ${
                    touched[f.key] && errors[f.key] ? "border-red-500" : "border-slate-300"
                  }`}
                />
                {touched[f.key] && errors[f.key] && (
                  <p className="text-xs text-red-600 mt-1">{errors[f.key]}</p>
                )}
              </div>
            ))}
            {serverError && <p className="text-sm text-red-600">{serverError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-slate-200 px-4 py-2 text-slate-700">
                Cancel
              </button>
              <button className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}