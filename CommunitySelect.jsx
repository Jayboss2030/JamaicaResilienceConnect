import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useParishCommunities } from "@/hooks/useReference";
import { cn } from "@/lib/utils";

/**
 * Searchable community picker. Options always come from the shared Community
 * database filtered by the selected parish, and it never shows another parish's
 * communities. Handles loading, empty and error states.
 */
export default function CommunitySelect({
  parishName,
  value,
  onChange,
  id,
  placeholder = "Select a community",
  disabled = false,
  allowAll = false,
  allLabel = "All communities",
  className,
}) {
  const [open, setOpen] = useState(false);
  const { communities, isLoading, error, refetch } = useParishCommunities(parishName);

  const options = useMemo(() => {
    const list = communities.map((c) => ({ value: c.name, label: c.name, type: c.community_type }));
    return allowAll ? [{ value: "all", label: allLabel }, ...list] : list;
  }, [communities, allowAll, allLabel]);

  const selected = options.find((o) => o.value === value);
  const disabledAll = disabled || (!parishName && !allowAll);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={placeholder}
          disabled={disabledAll}
          className={cn("w-full justify-between font-normal", !selected && "text-muted-foreground", className)}
        >
          <span className="truncate">{selected ? selected.label : parishName || allowAll ? placeholder : "Select a parish first"}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search communities…" />
          <CommandList>
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading communities…
              </div>
            ) : error ? (
              <div className="px-3 py-4 text-sm">
                <p className="flex items-center gap-1.5 text-destructive">
                  <TriangleAlert className="h-4 w-4" aria-hidden="true" /> Communities could not be loaded.
                </p>
                <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => refetch()}>
                  Try again
                </Button>
              </div>
            ) : (
              <>
                <CommandEmpty>
                  {parishName ? `No community matches that name in ${parishName}.` : "Select a parish first."}
                </CommandEmpty>
                <CommandGroup>
                  {options.map((o) => (
                    <CommandItem
                      key={o.value}
                      value={o.label}
                      onSelect={() => {
                        onChange(o.value);
                        setOpen(false);
                      }}
                    >
                      <Check className={cn("mr-2 h-4 w-4", value === o.value ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                      <span className="flex-1 truncate">{o.label}</span>
                      {o.type && <span className="ml-2 text-[10px] uppercase tracking-wide text-muted-foreground">{o.type}</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}