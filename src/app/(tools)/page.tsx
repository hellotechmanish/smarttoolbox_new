// // src/app/(tools)/page.tsx
// import { redirect } from "next/navigation";

// // ✅ Example mock function to get user role
// async function getUserRole(): Promise<"candidate" | "admin"> {
//   // Simulate fetching user role (e.g., from DB, API, or session)
//   // For now, just hardcode a role
//   const role: "candidate" | "admin" = "candidate";
//   return role;
// }

// export default async function Page() {
//   const role = await getUserRole();

//   if (role === "admin") {
//     redirect("/admin");
//   } else {
//     redirect("/candidate");
//   }
// }

import { redirect } from "next/navigation";

export default function ToolsPage() {
  // Redirect all visitors (no login required)
  redirect("/candidate");
}
