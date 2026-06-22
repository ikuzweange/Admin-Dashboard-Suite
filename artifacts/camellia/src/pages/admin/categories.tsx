import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  getGetCategoriesQueryKey,
  getGetPublicMenuQueryKey,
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
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface Category {
  id: number;
  name: string;
  description?: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

type CategoryForm = z.infer<typeof categorySchema>;

function CategoryFormDialog({
  open,
  onOpenChange,
  editCategory,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editCategory?: Category | null;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const form = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: editCategory?.name ?? "",
      description: editCategory?.description ?? "",
      sortOrder: editCategory?.sortOrder ?? 0,
    },
  });

  const isEditing = !!editCategory;

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetPublicMenuQueryKey() });
  }

  async function onSubmit(values: CategoryForm) {
    if (isEditing) {
      updateMutation.mutate(
        { id: editCategory!.id, data: values },
        {
          onSuccess: () => {
            toast({ title: "Category updated" });
            invalidate();
            onOpenChange(false);
          },
          onError: () => toast({ title: "Failed to update category", variant: "destructive" }),
        },
      );
    } else {
      createMutation.mutate(
        { data: values },
        {
          onSuccess: () => {
            toast({ title: "Category created" });
            invalidate();
            onOpenChange(false);
          },
          onError: () => toast({ title: "Failed to create category", variant: "destructive" }),
        },
      );
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Category" : "New Category"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input placeholder="e.g. Brewed & Special" data-testid="input-category-name" {...form.register("name")} />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Textarea placeholder="Brief description..." rows={2} {...form.register("description")} />
          </div>
          <div className="space-y-1.5">
            <Label>Sort Order</Label>
            <Input type="number" min="0" data-testid="input-category-sort" {...form.register("sortOrder")} />
            <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} data-testid="button-save-category">
              {isPending ? "Saving..." : isEditing ? "Save Changes" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: categories, isLoading } = useGetCategories({
    query: { queryKey: getGetCategoriesQueryKey() },
  });
  const deleteMutation = useDeleteCategory();

  const [formOpen, setFormOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  function openCreate() {
    setEditCategory(null);
    setFormOpen(true);
  }

  function openEdit(cat: Category) {
    setEditCategory(cat);
    setFormOpen(true);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(
      { id: deleteTarget.id },
      {
        onSuccess: () => {
          toast({ title: "Category deleted" });
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetPublicMenuQueryKey() });
          setDeleteTarget(null);
        },
        onError: () => toast({ title: "Failed to delete category", variant: "destructive" }),
      },
    );
  }

  return (
    <AdminGuard>
      <AdminLayout title="Categories">
        <div className="max-w-4xl space-y-5">
          {/* Actions bar */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {categories ? `${categories.length} categories` : ""}
            </p>
            <Button onClick={openCreate} data-testid="button-new-category">
              <Plus className="w-4 h-4 mr-1.5" /> New Category
            </Button>
          </div>

          {/* Table */}
          <Card className="overflow-hidden">
            {isLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-4 w-48 flex-1" />
                    <Skeleton className="h-4 w-10" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ))}
              </div>
            ) : categories?.length === 0 ? (
              <div className="py-16 text-center">
                <Tag className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No categories yet</p>
                <Button variant="outline" size="sm" className="mt-3" onClick={openCreate}>
                  Create your first category
                </Button>
              </div>
            ) : (
              <div>
                {/* Header */}
                <div className="hidden sm:grid grid-cols-[1fr_2fr_80px_120px] gap-4 px-5 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  <span>Name</span>
                  <span>Description</span>
                  <span>Order</span>
                  <span className="text-right">Actions</span>
                </div>
                <div className="divide-y divide-border">
                  {categories?.map((cat) => (
                    <div
                      key={cat.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_80px_120px] gap-2 sm:gap-4 px-5 py-4 items-center"
                      data-testid={`row-category-${cat.id}`}
                    >
                      <p className="font-medium text-sm">{cat.name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {cat.description ?? <span className="italic opacity-50">No description</span>}
                      </p>
                      <p className="text-sm tabular-nums text-muted-foreground">{cat.sortOrder}</p>
                      <div className="flex items-center gap-2 sm:justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEdit(cat)}
                          data-testid={`button-edit-category-${cat.id}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(cat)}
                          data-testid={`button-delete-category-${cat.id}`}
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
        </div>

        <CategoryFormDialog
          open={formOpen}
          onOpenChange={(v) => {
            setFormOpen(v);
            if (!v) setEditCategory(null);
          }}
          editCategory={editCategory}
        />

        <DeleteConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title="Delete category"
          description={`Delete "${deleteTarget?.name}"? All menu items in this category will also be deleted.`}
          onConfirm={confirmDelete}
          isLoading={deleteMutation.isPending}
        />
      </AdminLayout>
    </AdminGuard>
  );
}
