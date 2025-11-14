import React from "react";
import AdminHeader from "@/components/custom/admin/layout/adminHeader";
import AdminSidebar from "@/components/custom/admin/layout/adminSidebar";
import CandidateHeader from "@/components/custom/candidate/layout/CandidateHeader";
import CandidateSidebar from "@/components/custom/candidate/layout/CandidateSidebar";
import { getUserRole } from "../../../lib/auth";

export default async function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 🧠 Step 1: Get user role (admin, candidate, or guest)
  const role = await getUserRole();

  // 🧩 Step 2: Choose layout based on role
  if (role === "admin") {
    return (
      <html lang="en">
        <body className="flex min-h-screen bg-gray-50">
          <AdminSidebar />
          <div className="flex-1 flex flex-col">
            <AdminHeader />
            <main className="flex-1 p-6">{children}</main>
          </div>
        </body>
      </html>
    );
  }

  // Default layout → Candidate
  return (
    <html lang="en">
      <body className="flex min-h-screen bg-gray-100">
        <CandidateSidebar />
        <div className="flex-1 flex flex-col">
          <CandidateHeader />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
