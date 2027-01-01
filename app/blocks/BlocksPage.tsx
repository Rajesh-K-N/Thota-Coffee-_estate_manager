"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Button } from "@/components/ui/button";
import { RoleNav } from "@/components/role-nav";
import { DataControls } from "@/components/data-controls";
import { addBlock } from "./actions";

interface Block {
  id: string;
  name: string;
  acres: number;
  coffee_type?: string | null;
}

export function BlocksPage({ estateId }: { estateId: string }) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAcres, setNewAcres] = useState("");
  const [newCoffeeType, setNewCoffeeType] = useState("");

  const fetchBlocks = () => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );
    supabase
      .from("blocks")
      .select("id,name,acres,coffee_type")
      .eq("estate_id", estateId)
      .order("name")
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setBlocks(data ?? []);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBlocks();
  }, [estateId]);

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      alert("Block name is required");
      return;
    }
    const acresNum = parseFloat(newAcres);
    if (isNaN(acresNum) || acresNum <= 0) {
      alert("Acres must be greater than 0");
      return;
    }

    try {
      await addBlock(estateId, newName, acresNum, newCoffeeType || null);
    } catch (insertError) {
      alert(insertError instanceof Error ? insertError.message : "Failed to add block.");
      return;
    }

    setNewName("");
    setNewAcres("");
    setNewCoffeeType("");
    setShowAddModal(false);
    fetchBlocks();
  };

  return (
    <main className="min-h-screen">
      <RoleNav role="owner" />
      <div className="px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-5xl">
        <header className="flex justify-between items-center">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-primary">Estate setup</p>
            <h1 className="mt-2 text-3xl font-bold">My Estate Blocks</h1>
          </div>
          <Button onClick={() => setShowAddModal(true)}>Add Block</Button>
        </header>

        <div className="mt-8 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card">
          {loading ? (
            <p className="p-8 text-center text-muted-foreground">Loading blocks...</p>
          ) : error ? (
            <p className="p-8 text-center text-destructive">{error}</p>
          ) : blocks.length ? (
            <DataControls rows={blocks} searchableKeys={["name", "acres", "coffee_type"]} filterKey="coffee_type" filterOptions={[...new Set(blocks.map((block) => block.coffee_type).filter(Boolean))].map((value) => ({ value: value as string, label: value as string }))}>
              {(pageRows) => (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-4">Name</th>
                  <th className="p-4">Acres</th>
                  <th className="p-4">Coffee type</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((block) => (
                  <tr key={block.id} className="border-b border-border last:border-0">
                    <td className="p-4 font-bold">{block.name}</td>
                    <td className="p-4">{block.acres}</td>
                    <td className="p-4">{block.coffee_type ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
              )}
            </DataControls>
          ) : (
            <p className="p-8 text-center text-muted-foreground">No blocks found. Add a block to get started.</p>
          )}
        </div>

        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card p-6 rounded-[var(--radius-card)] border border-border w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add New Block</h2>
              <form onSubmit={handleAddBlock} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Block Name *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-[var(--radius-button)] border border-input bg-background"
                    placeholder="e.g. North Valley"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Acres *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newAcres}
                    onChange={(e) => setNewAcres(e.target.value)}
                    className="w-full px-3 py-2 rounded-[var(--radius-button)] border border-input bg-background"
                    placeholder="e.g. 25.5"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Coffee Type</label>
                  <select
                    value={newCoffeeType}
                    onChange={(e) => setNewCoffeeType(e.target.value)}
                    className="w-full px-3 py-2 rounded-[var(--radius-button)] border border-input bg-background"
                  >
                    <option value="">Select type</option>
                    <option value="Arabica">Arabica</option>
                    <option value="Robusta">Robusta</option>
                    <option value="Liberica">Liberica</option>
                    <option value="Excelsa">Excelsa</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Save Block</Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>
      </div>
    </main>
  );
}
