export async function getUserRole(): Promise<"admin" | "candidate" | "guest"> {
  // In production: check cookies or JWT here
  // Example simulation for testing:
  const role = process.env.NEXT_PUBLIC_ROLE || "candidate";
  return role as "admin" | "candidate" | "guest";
}
