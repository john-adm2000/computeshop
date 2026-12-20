"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfile, changePassword } from "@/lib/customer-actions";

export function ProfileForm({
  name,
  phone,
  email,
}: {
  name: string;
  phone: string;
  email: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [formName, setFormName] = useState(name);
  const [formPhone, setFormPhone] = useState(phone);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateProfile({ name: formName, phone: formPhone || undefined });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      } else setError(res.error);
    });
  }

  function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    startTransition(async () => {
      const res = await changePassword({ currentPassword: currentPw, newPassword: newPw });
      if (res.ok) {
        setPwMsg({ ok: true, text: "Password updated." });
        setCurrentPw("");
        setNewPw("");
      } else setPwMsg({ ok: false, text: res.error });
    });
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="font-semibold text-gray-900 dark:text-white">Profile</h2>
      <form onSubmit={saveProfile} className="mt-4 flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Name</label>
          <input required value={formName} onChange={(e) => setFormName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Email</label>
          <input value={email} disabled className={`${inputCls} bg-gray-50 text-gray-500 dark:bg-gray-800/50`} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">Mobile</label>
          <input value={formPhone} onChange={(e) => setFormPhone(e.target.value)} inputMode="numeric" maxLength={10} className={inputCls} placeholder="9876543210" />
        </div>
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        {saved && <p className="text-xs text-green-600 dark:text-green-400">Profile updated.</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-fit rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save profile"}
        </button>
      </form>

      <div className="mt-6 border-t border-gray-100 pt-5 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Change password</h3>
        <form onSubmit={savePassword} className="mt-3 flex flex-col gap-3">
          <input
            type="password"
            required
            placeholder="Current password"
            autoComplete="current-password"
            value={currentPw}
            onChange={(e) => setCurrentPw(e.target.value)}
            className={inputCls}
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New password (min 8 chars)"
            autoComplete="new-password"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className={inputCls}
          />
          {pwMsg && (
            <p className={`text-xs ${pwMsg.ok ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {pwMsg.text}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-fit rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Update password
          </button>
        </form>
      </div>
    </div>
  );
}
