"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAddress, deleteAddress, setDefaultAddress } from "@/lib/customer-actions";
import { MapPin, Plus, Pencil, Trash2, Check } from "lucide-react";

type Address = {
  id: string;
  label: string | null;
  name: string | null;
  phone: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

const EMPTY = {
  label: "",
  name: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

export function AddressManager({
  customerName,
  customerPhone,
  states,
  addresses,
}: {
  customerName: string;
  customerPhone: string;
  states: string[];
  addresses: Address[];
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(addresses.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY, name: customerName, phone: customerPhone });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white";
  const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400";

  function startAdd() {
    setEditingId(null);
    setForm({ ...EMPTY, name: customerName, phone: customerPhone });
    setShowForm(true);
    setError(null);
  }

  function startEdit(a: Address) {
    setEditingId(a.id);
    setForm({
      label: a.label ?? "",
      name: a.name ?? "",
      phone: a.phone ?? "",
      addressLine1: a.addressLine1,
      addressLine2: a.addressLine2 ?? "",
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isDefault: a.isDefault,
    });
    setShowForm(true);
    setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveAddress(editingId, form);
      if (res.ok) {
        setShowForm(false);
        setEditingId(null);
        router.refresh();
      } else setError(res.error ?? "Save failed");
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this address?")) return;
    startTransition(async () => {
      await deleteAddress(id);
      router.refresh();
    });
  }

  function makeDefault(id: string) {
    startTransition(async () => {
      await setDefaultAddress(id);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {addresses.length > 0 && (
        <button
          onClick={startAdd}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-600 hover:border-brand-400 hover:text-brand-600 dark:border-gray-700 dark:text-gray-400"
        >
          <Plus className="h-4 w-4" /> Add new address
        </button>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="rounded-xl border border-brand-200 bg-brand-50/50 p-5 dark:border-brand-900 dark:bg-brand-950/20"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {editingId ? "Edit address" : "Add address"}
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Label</label>
              <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className={inputCls} placeholder="Home / Office" />
            </div>
            <div>
              <label className={labelCls}>Receiver name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="numeric" maxLength={10} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Address line 1 *</label>
              <input required value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} className={inputCls} placeholder="House no, street, area" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Address line 2</label>
              <input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} className={inputCls} placeholder="Landmark, locality (optional)" />
            </div>
            <div>
              <label className={labelCls}>City *</label>
              <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>State *</label>
              <select required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputCls}>
                <option value="">Select state…</option>
                {states.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Pincode *</label>
              <input required value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} inputMode="numeric" maxLength={6} className={inputCls} />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="h-4 w-4 rounded border-gray-300 text-brand-600" />
                Set as default
              </label>
            </div>
          </div>
          {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="mt-4 flex gap-2">
            <button type="submit" disabled={pending} className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
              {pending ? "Saving…" : editingId ? "Save changes" : "Save address"}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <div
            key={a.id}
            className={`relative rounded-xl border p-5 ${
              a.isDefault
                ? "border-brand-300 bg-brand-50/50 dark:border-brand-800 dark:bg-brand-950/20"
                : "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
            }`}
          >
            {a.isDefault && (
              <span className="absolute right-4 top-4 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                Default
              </span>
            )}
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {a.label || "Address"}
              </p>
            </div>
            <address className="mt-2 text-sm not-italic leading-relaxed text-gray-600 dark:text-gray-400">
              {a.name ?? customerName}
              {a.phone ? ` · ${a.phone}` : ""}
              <br />
              {a.addressLine1}
              {a.addressLine2 ? `, ${a.addressLine2}` : ""}
              <br />
              {a.city}, {a.state} — {a.pincode}
            </address>
            <div className="mt-3 flex gap-2">
              {!a.isDefault && (
                <button
                  onClick={() => makeDefault(a.id)}
                  disabled={pending}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                >
                  <Check className="h-3.5 w-3.5" /> Make default
                </button>
              )}
              <button
                onClick={() => startEdit(a)}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                onClick={() => remove(a.id)}
                disabled={pending}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {addresses.length === 0 && !showForm && (
        <p className="text-sm text-gray-500">No saved addresses yet.</p>
      )}
    </div>
  );
}
