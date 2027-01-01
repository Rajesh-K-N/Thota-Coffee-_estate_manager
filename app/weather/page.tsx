import { requireEstateOwner } from "@/lib/owner";
import { RoleNav } from "@/components/role-nav";
import { WeatherClient } from "./weather-client";
import { connection } from "next/server";

export const instant = false;

export default async function WeatherPage() {
  await connection();
  await requireEstateOwner();
  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <WeatherClient />
    </main>
  );
}
