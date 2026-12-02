"use client";

import { useState, useMemo } from "react";
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty,
} from "@/components/ui/command";
import { templates } from "@/lib/templates";
import { Loader2 } from "lucide-react";

const formatFolderName = (name: string = "") =>
  name.replace(/^US Customer Facing\s*-\s*/i, "").trim();

// Use folderName if present, otherwise fall back to category
const getFolderName = (group: any): string =>
  group?.folderName || group?.category || "";

export default function TemplateSelector({ onSelect, loading }: any) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);

  const folders = useMemo(() => {
    return Array.from(
      new Set(templates.map((group: any) => getFolderName(group)).filter(Boolean))
    ) as string[];
  }, []);

  const allTemplates = useMemo(() => {
    return templates.flatMap((group: any) =>
      group.items.map((item: any) => ({
        name: item,
        category: group.category,
        folderName: getFolderName(group),
      }))
    );
  }, []);

  const filteredTemplates = useMemo(() => {
    const folderTemplates = activeFolder
      ? allTemplates.filter((t) => t.folderName === activeFolder)
      : allTemplates;

    if (!search) return folderTemplates;

    return folderTemplates.filter((t) =>
      t.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, activeFolder, allTemplates]);

  return (
    <div className="border rounded-xl bg-muted/20 shadow-sm">
      <Command shouldFilter={false} className="bg-transparent">

        {/* Input */}
        <div className="border-b px-3 py-2">
          <CommandInput
            placeholder="Search templates..."
            value={search}
            onValueChange={setSearch}
            className="text-sm"
          />
        </div>

        {/* Folder Filters */}
        <div className="flex gap-2 overflow-x-auto border-b px-3 py-2">
          <button
            type="button"
            onClick={() => setActiveFolder(null)}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-all
              ${activeFolder === null ? "bg-primary/10 border-primary/30 font-medium" : "hover:bg-muted"}
            `}
          >
            All
          </button>

          {folders.map((folder) => (
            <button
              key={folder}
              type="button"
              title={folder}
              onClick={() => setActiveFolder(folder)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-all
                ${activeFolder === folder ? "bg-primary/10 border-primary/30 font-medium" : "hover:bg-muted"}
              `}
            >
              {formatFolderName(folder)}
            </button>
          ))}
        </div>

        {/* List */}
        <CommandList className="max-h-48 overflow-auto p-2">
          <CommandEmpty>No templates found.</CommandEmpty>

          {filteredTemplates.map((item) => {
            const isActive = selected === item.name;

            return (
              <CommandItem
                key={`${item.category}-${item.name}`}
                value={item.name}
                onSelect={() => {
                  setSelected(item.name);
                  onSelect({ name: item.name });
                }}
                className={`rounded-lg px-3 py-2 cursor-pointer transition-all
                  ${isActive ? "bg-primary/10 border border-primary/30" : "hover:bg-muted"}
                `}
              >
                <div className="flex items-center justify-between w-full">

                  {/* Left */}
                  <div className="flex flex-col">
                    <span className="font-medium">{item.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.category}
                    </span>
                  </div>

                  {/* Right (loader) */}
                  {loading && isActive && (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  )}
                </div>
              </CommandItem>
            );
          })}
        </CommandList>
      </Command>
    </div>
  );
}