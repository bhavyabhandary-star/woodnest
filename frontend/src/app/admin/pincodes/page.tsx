"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Pincode } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Alert, Badge, Button, Card, Field, Input, PageTitle } from "@/components/ui";

export default function AdminPincodes() {
  const { toast } = useAuth();
  const [list, setList] = useState<Pincode[] | null>(null);
  const [form, setForm] = useState({ code: "", city: "", state: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => api<{ pincodes: Pincode[] }>("/admin/pincodes").then((d) => setList(d.pincodes)).catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api("/admin/pincodes", { method: "POST", body: form });
      toast(`${form.code} added`);
      setForm({ code: "", city: "", state: "" });
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(p: Pincode) {
    try {
      await api(`/admin/pincodes/${p.id}`, { method: "PATCH", body: { active: !p.active } });
      toast(`${p.code} ${p.active ? "paused" : "active again"}`);
      load();
    } catch (err) {
      toast((err as Error).message, "error");
    }
  }

  return (
    <>
      <PageTitle sub={list ? `${list.filter((p) => p.active).length} active of ${list.length}` : undefined}>Serviceable pincodes</PageTitle>
      <Card className="mb-6 p-5">
        <form onSubmit={add} className="grid items-end gap-3 sm:grid-cols-[120px_1fr_1fr_auto]">
          <Field label="Pincode"><Input inputMode="numeric" maxLength={6} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.replace(/\D/g, "") })} /></Field>
          <Field label="City"><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
          <Field label="State"><Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></Field>
          <Button type="submit" loading={saving}>Add</Button>
        </form>
        {error && <div className="mt-3"><Alert tone="danger">{error}</Alert></div>}
      </Card>
      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-surface-alt text-left text-xs uppercase tracking-wide text-muted">
            <tr><th className="px-4 py-3">Pincode</th><th className="px-4 py-3">City</th><th className="px-4 py-3">State</th><th className="px-4 py-3">Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list?.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono">{p.code}</td>
                <td className="px-4 py-3">{p.city}</td>
                <td className="px-4 py-3">{p.state}</td>
                <td className="px-4 py-3">{p.active ? <Badge tone="success">Delivering</Badge> : <Badge>Paused</Badge>}</td>
                <td className="px-4 py-3 text-right">
                  <button className="text-primary hover:underline" onClick={() => toggle(p)}>{p.active ? "Pause" : "Resume"}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
