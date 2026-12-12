import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

export interface CrudField<T> {
  id: string;
  label: string;
  kind: "text" | "email" | "number" | "textarea" | "select";
  options?: readonly string[];
  required?: boolean;
  hint?: string;
  get: (item: T) => string;
  set: (item: T, value: string) => T;
}

export interface CrudColumn<T> {
  header: string;
  cell: (item: T) => ReactNode;
}

interface CrudPanelProps<T extends { id: string }> {
  /** Singular name shown in buttons and messages, e.g. "student". */
  noun: string;
  items: T[];
  columns: CrudColumn<T>[];
  fields: CrudField<T>[];
  /** Leave out when new records are created elsewhere (students register themselves). */
  create?: () => T;
  nameOf: (item: T) => string;
  searchText: (item: T) => string;
  onSave: (item: T) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

interface Draft<T> {
  base: T;
  isNew: boolean;
  values: Record<string, string>;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CrudPanel<T extends { id: string }>({
  noun,
  items,
  columns,
  fields,
  create,
  nameOf,
  searchText,
  onSave,
  onDelete,
}: CrudPanelProps<T>) {
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft<T> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [removing, setRemoving] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);

  const visible = items.filter((item) =>
    searchText(item).toLowerCase().includes(query.trim().toLowerCase()),
  );

  const open = (item: T, isNew: boolean) => {
    setErrors({});
    setDraft({
      base: item,
      isNew,
      values: Object.fromEntries(fields.map((field) => [field.id, field.get(item)])),
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const found: Record<string, string> = {};
    for (const field of fields) {
      const value = (draft.values[field.id] ?? "").trim();
      if (field.required && !value) found[field.id] = `${field.label} is required.`;
      else if (field.kind === "email" && value && !EMAIL.test(value))
        found[field.id] = "Enter a valid email address.";
      else if (field.kind === "number" && value && !Number.isFinite(Number(value)))
        found[field.id] = "Enter a number.";
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const item = fields.reduce(
      (current, field) => field.set(current, (draft.values[field.id] ?? "").trim()),
      draft.base,
    );
    setSaving(true);
    try {
      await onSave(item);
      toast.success(draft.isNew ? `Added ${nameOf(item)}` : `Saved ${nameOf(item)}`);
      setDraft(null);
    } catch {
      toast.error(`Could not save this ${noun}. Please try again.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${noun}s`}
            aria-label={`Search ${noun}s`}
            className="pl-9"
          />
        </div>
        {create && (
          <Button onClick={() => open(create(), true)}>
            <Plus /> Add {noun}
          </Button>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.header}>{column.header}</TableHead>
              ))}
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((item) => (
              <TableRow key={item.id}>
                {columns.map((column) => (
                  <TableCell key={column.header}>{column.cell(item)}</TableCell>
                ))}
                <TableCell className="text-right whitespace-nowrap">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${nameOf(item)}`}
                    onClick={() => open(item, false)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${nameOf(item)}`}
                    onClick={() => setRemoving(item)}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="py-10 text-center text-muted-foreground">
                  {items.length === 0 ? `No ${noun}s yet.` : `No ${noun}s match your search.`}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        Showing {visible.length} of {items.length} {noun}s
      </p>

      <Dialog open={draft !== null} onOpenChange={(next) => !next && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{draft?.isNew ? `Add ${noun}` : `Edit ${noun}`}</DialogTitle>
            <DialogDescription>Changes show across the site straight away.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form onSubmit={(event) => void submit(event)} noValidate className="grid gap-4">
              {fields.map((field) => {
                const inputId = `${noun}-${field.id}`;
                const value = draft.values[field.id] ?? "";
                const error = errors[field.id];
                const change = (next: string) =>
                  setDraft({ ...draft, values: { ...draft.values, [field.id]: next } });
                return (
                  <div key={field.id} className="grid gap-1.5">
                    <Label htmlFor={inputId}>{field.label}</Label>
                    {field.kind === "textarea" ? (
                      <Textarea
                        id={inputId}
                        rows={4}
                        value={value}
                        onChange={(event) => change(event.target.value)}
                      />
                    ) : field.kind === "select" ? (
                      <select
                        id={inputId}
                        value={value}
                        onChange={(event) => change(event.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {(field.options ?? []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        id={inputId}
                        type={field.kind === "number" ? "text" : field.kind}
                        inputMode={field.kind === "number" ? "decimal" : undefined}
                        value={value}
                        onChange={(event) => change(event.target.value)}
                      />
                    )}
                    {field.hint && !error && (
                      <p className="text-xs text-muted-foreground">{field.hint}</p>
                    )}
                    {error && (
                      <p role="alert" className="text-xs font-medium text-destructive">
                        {error}
                      </p>
                    )}
                  </div>
                );
              })}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>{draft.isNew ? `Add ${noun}` : "Save changes"}</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={removing !== null} onOpenChange={(next) => !next && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {removing ? nameOf(removing) : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the {noun} from the portal. You cannot undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!removing) return;
                const target = removing;
                setRemoving(null);
                onDelete(target.id).then(
                  () => toast.success(`Deleted ${nameOf(target)}`),
                  (error: unknown) =>
                    toast.error(error instanceof Error ? error.message : `Could not delete this ${noun}.`),
                );
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
