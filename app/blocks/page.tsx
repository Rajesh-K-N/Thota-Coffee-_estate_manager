import { requireEstateOwner } from "@/lib/owner";
import { BlocksPage } from "./BlocksPage";

export { BlocksPage } from "./BlocksPage";
export const instant = false;

export default async function Page() {
  const { estateId } = await requireEstateOwner();
  return <BlocksPage estateId={estateId} />;
}
