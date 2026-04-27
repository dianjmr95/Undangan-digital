import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAdminData } from "@/services/queries";
import { AdminDashboard } from "@/components/admin/dashboard";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const profileRes = await supabase.from("profiles").select("is_admin").eq("user_id", user.id).maybeSingle();
  const profile = profileRes.data as { is_admin: boolean } | null;

  if (!profile?.is_admin) {
    redirect("/admin/login");
  }

  const data = await getAdminData();

  return (
    <main className="section">
      <AdminDashboard data={data} />
    </main>
  );
}
