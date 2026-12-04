import type { Metadata } from "next";
import { AdminScreen } from "@/components/admin/admin-screen";
import "./admin.css";
export const metadata: Metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return <AdminScreen />;
}
