import type { Metadata } from "next";
import { DashboardPreview } from "@/features/auth/components/DashboardPreview";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk | KriyaTrack",
  description:
    "Sistem manajemen data pesanan dan pelacakan Pre-Order (PO) berbasis web untuk UMKM chiessewby.",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-white dark:bg-[#111922] lg:grid-cols-2">
      <LoginForm />
      <DashboardPreview />
    </main>
  );
}

