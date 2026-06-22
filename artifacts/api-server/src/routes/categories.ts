import { Router } from "express";
import { db } from "@workspace/db";
import { categoriesTable } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { getIo } from "../lib/socket.js";

const router = Router();

router.get("/categories", requireAuth, async (_req, res) => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.name));

  res.json(
    categories.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
  );
});

router.post("/categories", requireAuth, async (req, res) => {
  const { name, description, sortOrder } = req.body as {
    name?: string;
    description?: string;
    sortOrder?: number;
  };

  if (!name || name.trim().length === 0) {
    res.status(400).json({ error: "Bad Request", message: "name is required" });
    return;
  }

  const [category] = await db
    .insert(categoriesTable)
    .values({
      name: name.trim(),
      description: description ?? null,
      sortOrder: sortOrder ?? 0,
    })
    .returning();

  getIo().emit("menu:updated");

  res.status(201).json({
    ...category,
    createdAt: category!.createdAt.toISOString(),
    updatedAt: category!.updatedAt.toISOString(),
  });
});

router.get("/categories/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, id))
    .limit(1);

  if (!category) {
    res.status(404).json({ error: "Not Found", message: "Category not found" });
    return;
  }

  res.json({
    ...category,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  });
});

router.put("/categories/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const { name, description, sortOrder } = req.body as {
    name?: string;
    description?: string;
    sortOrder?: number;
  };

  const updateData: Partial<typeof categoriesTable.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (name !== undefined) updateData.name = name.trim();
  if (description !== undefined) updateData.description = description;
  if (sortOrder !== undefined) updateData.sortOrder = sortOrder;

  const [updated] = await db
    .update(categoriesTable)
    .set(updateData)
    .where(eq(categoriesTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "Category not found" });
    return;
  }

  getIo().emit("menu:updated");

  res.json({
    ...updated,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

router.delete("/categories/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const [deleted] = await db
    .delete(categoriesTable)
    .where(eq(categoriesTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Not Found", message: "Category not found" });
    return;
  }

  getIo().emit("menu:updated");

  res.json({ success: true, message: "Category deleted" });
});

export default router;
