import { requireEstateOwner } from "@/lib/owner";
import { BlocksPage } from "./BlocksPage";

export { BlocksPage } from "./BlocksPage";
export const instant = false;

export default async function Page() {
  const { supabase, estateId } = await requireEstateOwner();
  const { data: blocks, error } = await supabase
    .from("blocks")
    .select("id,name,acres,coffee_type")
    .eq("estate_id", estateId)
    .order("name");

  if (error) throw error;
  return <BlocksPage estateId={estateId} initialBlocks={blocks ?? []} />;
}
