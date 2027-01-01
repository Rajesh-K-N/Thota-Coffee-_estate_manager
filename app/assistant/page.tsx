import { requireEstateOwner } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { AssistantClient } from "./assistant-client";
import { connection } from "next/server";

export const instant = false;

export default async function AssistantPage() {
  await connection();
  await requireEstateOwner();
  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <AssistantClient />
    </main>
  );
}
