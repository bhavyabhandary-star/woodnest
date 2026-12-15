import { AdminShell } from "@/components/AdminShell";

export const metadata = { title: "Admin · WoodNest" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
