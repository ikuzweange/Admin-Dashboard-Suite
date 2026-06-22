import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetMenuItems,
  useGetCategories,
  useCreateMenuItem,
  useUpdateMenuItem,
  useDeleteMenuItem,
  getGetMenuItemsQueryKey,
  getGetCategoriesQueryKey,
  getGetPublicMenuQueryKey,
  getGetDashboardStatsQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/AdminLayout";
import { AdminGuard } from "@/components/AdminGuard";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight, UtensilsCrossed } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface MenuItem {
  id: number;
  name: string;
  description?: string | null;
  price: number;
  categoryId: number;
  categoryName?: string | null;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

const itemSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be >= 0"),
  categoryId: z.coerce.number().int().positive("Category is required"),
  isAvailable: z.boolean().default(true),
});

type ItemForm = z.infer<typeof itemSchema>;

function formatPrice(price: number) {
  return `RWF ${price.toLocaleString()}`;
}

function ItemFormDialog({
  open,
  onOpenChange,
  editItem,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editItem?: MenuItem | null;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const { data: categories } = useGetCategories({ query: { queryKey: getGetCategoriesQueryKey() } });

  const form = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: editItem?.name ?? "",
      description: editItem?.description ?? "",
      price: editItem?.price ?? 0,
      categoryId: editItem?.categoryId ?? 0,
      isAvailable: editItem?.isAvailable ?? true,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: editItem?.name ?? "",
        description: editItem?.description ?? "",
        price: editItem?.price ?? 0,
        categoryId: editItem?.categoryId ?? 0,
        isAvailable: editItem?.isAvailable ?? true,
      });
    }
  }, [open, editItem]);

  const isEditing = !!editItem;

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetPublicMenuQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
  }

  async function onSubmit(values: ItemForm) {
    if (isEditing) {
      updateMutation.mutate(
        { id: editItem!.id, data: values },
        {
          onSuccess: () => {
            toast({ title: "Item updated" });
            invalidate();
            onOpenChange(false);
          },
          onError: () => toast({ title: "Failed to update item", variant: "destructive" }),
        },
      );
    } else {
      createMutation.mutate(
        { data: values },
        {
          onSuccess: () => {
            toast({ title: "Item created" });
            invalidate();
            onOpenChange(false);
          },
          onError: () => toast({ title: "Failed to create item", variant: "destructive" }),
        },
      );
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Menu Item" : "New Menu Item"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input placeholder="e.g. Cafe Latte" data-testid="input-item-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Textarea placeholder="Brief description..." rows={2} {...form.register("description")} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Price (RWF)</Label>
              <Input type="number" min="0" step="100" placeholder="3000" data-testid="input-item-price" {...form.register("price")} />
              {form.formState.errors.price && (
                <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={form.watch("categoryId") ? String(form.watch("categoryId")) : ""}
                onValueChange={(v) => form.setValue("categoryId", parseInt(v))}
              >
                <SelectTrigger data-testid="select-item-category">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.categoryId && (
                <p className="text-xs text-destructive">{form.formState.errors.categoryId.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <Label className="text-sm">Available</Label>
              <p className="text-xs text-muted-foreground">Show on public menu</p>
            </div>
            <Switch
              checked={form.watch("isAvailable")}
              onCheckedChange={(v) => form.setValue("isAvailable", v)}
              data-testid="switch-item-available"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-item">
              {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function MenuItemsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [availableFilter, setAvailableFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  const params = {
    page,
    limit: 20,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(categoryFilter !== "all" ? { categoryId: parseInt(categoryFilter) } : {}),
    ...(availableFilter !== "all" ? { available: availableFilter === "true" } : {}),
  };

  const { data, isLoading } = useGetMenuItems(params, {
    query: { queryKey: getGetMenuItemsQueryKey(params) },
  });
  const { data: categories } = useGetCategories({ query: { queryKey: getGetCategoriesQueryKey() } });
  const deleteMutation = useDeleteMenuItem();

  function openCreate() {
    setEditItem(null);
    setFormOpen(true);
  }

  function openEdit(item: MenuItem) {
    setEditItem(item);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          toast({ title: "Item deleted" });
          queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetPublicMenuQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardStatsQueryKey() });
          setDeleteTarget(null);
        },
        onError: () => toast({ title: "Failed to delete item", variant: "destructive" }),
      },
    );
  }

  const totalPages = data?.totalPages ?? 1;

  return (
    <AdminGuard>
      <AdminLayout title="Menu Items">
        <div className="max-w-6xl space-y-5">
          {/* Filters bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="input-search"
              />
            </div>

            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-44" data-testid="select-filter-category">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={availableFilter} onValueChange={(v) => { setAvailableFilter(v); setPage(1); }}>
              <SelectTrigger className="w-full sm:w-40" data-testid="select-filter-availability">
                <SelectValue placeholder="All status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All status</SelectItem>
                <SelectItem value="true">Active only</SelectItem>
                <SelectItem value="false">Inactive only</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={openCreate} className="sm:ml-auto" data-testid="button-new-item">
              <Plus className="w-4 h-4 mr-1.5" /> New Item
            </Button>
          </div>

          {/* Info */}
          {!isLoading && data && (
            <p className="text-sm text-muted-foreground">
              {data.total} item{data.total !== 1 ? "s" : ""}
              {debouncedSearch ? ` matching "${debouncedSearch}"` : ""}
            </p>
          )}

          {/* Table */}
          <Card className="overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-14 ml-auto" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ))}
              </div>
            ) : data?.items.length === 0 ? (
              <div className="py-16 text-center">
                <UtensilsCrossed className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No items found</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={openCreate}>
                  Add your first item
                </Button>
              </div>
            ) : (
              <div>
                {/* Header */}
                <div className="hidden md:grid md:grid-cols-[2fr_1.5fr_100px_100px_120px] gap-4 px-5 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  <span>Name</span>
                  <span>Category</span>
                  <span>Price</span>
                  <span>Status</span>
                  <span className="text-right">Actions</span>
                </div>
                <div className="divide-y divide-border">
                  {data?.items.map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 md:grid-cols-[2fr_1.5fr_100px_100px_120px] gap-2 md:gap-4 px-5 py-4 items-center"
                      data-testid={`row-item-${item.id}`}
                    >
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{item.description}</p>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.categoryName ?? <span className="italic opacity-60">Uncategorized</span>}
                      </p>
                      <p className="text-sm font-semibold text-primary tabular-nums" data-testid={`price-${item.id}`}>
                        {formatPrice(item.price)}
                      </p>
                      <div>
                        <Badge
                          variant={item.isAvailable ? "default" : "secondary"}
                          className="text-xs"
                          data-testid={`status-item-${item.id}`}
                        >
                          {item.isAvailable ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 md:justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEdit(item)}
                          data-testid={`button-edit-item-${item.id}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(item)}
                          data-testid={`button-delete-item-${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Pagination */}
          {data && totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  data-testid="button-prev-page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  data-testid="button-next-page"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <ItemFormDialog
          open={formOpen}
          onOpenChange={(v) => {
            setFormOpen(v);
            if (!v) setEditItem(null);
          }}
          editItem={editItem}
        />

        <DeleteConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title="Delete menu item"
          description={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
          onConfirm={confirmDelete}
          isLoading={deleteMutation.isPending}
        />
      </AdminLayout>
    </AdminGuard>
  );
}
