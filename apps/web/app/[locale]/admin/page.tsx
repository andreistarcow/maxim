import {getTranslations} from "next-intl/server";
import type { Metadata } from "next";
import { AdminScreen } from "@/components/admin/admin-screen";
import "./admin.css";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {title: t("studio"), robots: {index: false, follow: false}};
}
export default function AdminPage() {
  return <AdminScreen />;
}
