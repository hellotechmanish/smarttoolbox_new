"use client";

import React from "react";
import { useSidebar } from "@/context/SidebarContext";

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isExpanded, isMobileOpen, isHovered } = useSidebar();

  // 💡 Dynamic left margin based on sidebar state
  const sidebarWidth =
    isExpanded || isHovered || isMobileOpen ? "ml-[290px]" : "ml-[90px]";

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-all duration-300">
      {/* Sidebar */}

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${sidebarWidth}`}
      >
        <main className="flex-1 mt-16 p-6 text-gray-900 dark:text-gray-100 transition-all duration-300">
          {children}
        </main>
      </div>
    </div>
  );
}
