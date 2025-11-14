import { redirect } from "next/navigation";
import { getUserRole } from "../../lib/auth";

export default async function HomePage() {
  // 🔹 Check user role
  const role = await getUserRole();

  if (!role || role === "guest") {
    // 🚫 No role → redirect to /signin
    redirect("/signin");
  }

  // ✅ Role found → redirect to dashboard
  if (role === "admin") {
    redirect("/admin");
  } else if (role === "candidate") {
    redirect("/candidate");
  }

  // Fallback (should never hit this)
  return null;
}
