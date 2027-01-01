"use server";

import { createServerClient } from "@/lib/supabase/server";

export async function getBlocks(estateId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase.rpc("get_blocks_by_estate", {
    p_estate_id: estateId,
  });

  if (error) throw error;
  return data || [];
}

export async function addBlock(
  estateId: string,
  name: string,
  acres: number,
  coffeeType: string | null
) {
  const supabase = await createServerClient();
  const { error } = await supabase.rpc("add_block", {
    p_estate_id: estateId,
    p_name: name,
    p_acres: acres,
    p_coffee_type: coffeeType,
  });

  if (error) throw error;
}

export async function updateBlock(
  blockId: string,
  estateId: string,
  name: string,
  acres: number,
  coffeeType: string | null
) {
  const supabase = await createServerClient();
  const { error } = await supabase.rpc("update_block", {
    p_block_id: blockId,
    p_estate_id: estateId,
    p_name: name,
    p_acres: acres,
    p_coffee_type: coffeeType,
  });

  if (error) throw error;
}

export async function deleteBlock(blockId: string, estateId: string) {
  const supabase = await createServerClient();

  // First check if block has entries
  const { data: entries, error: checkError } = await supabase
    .from("harvest_entries")
    .select("id", { count: "exact" })
    .eq("block_id", blockId);

  if (checkError) throw checkError;
  if (entries && entries.length > 0) {
    throw new Error(
      `Cannot delete block: it has ${entries.length} ${
        entries.length === 1 ? "harvest entry" : "harvest entries"
      }`
    );
  }

  const { error } = await supabase
    .from("blocks")
    .delete()
    .eq("id", blockId);

  if (error) throw error;
}