import { Router } from "express";
import { db } from "@workspace/db";
import { menuItemsTable, categoriesTable } from "@workspace/db/schema";
import { eq, and, ilike, sql, desc, asc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";
import { getIo } from "../lib/socket.js";

const router = Router();

router.get("/menu-items", requireAuth, async (req, res) => {
  const { categoryId, search, available, page = "1", limit = "20" } = req.query as {
    categoryId?: string;
    search?: string;
    available?: string;
    page?: string;
    limit?: string;
  };

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  if (categoryId) conditions.push(eq(menuItemsTable.categoryId, parseInt(categoryId)));
  if (available !== undefined) conditions.push(eq(menuItemsTable.isAvailable, available === "true"));
  if (search) conditions.push(ilike(menuItemsTable.name, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db
      .select({
        id: menuItemsTable.id,
        name: menuItemsTable.name,
        description: menuItemsTable.description,
        price: menuItemsTable.price,
        categoryId: menuItemsTable.categoryId,
        categoryName: categoriesTable.name,
        isAvailable: menuItemsTable.isAvailable,
        createdAt: menuItemsTable.createdAt,
        updatedAt: menuItemsTable.updatedAt,
      })
      .from(menuItemsTable)
      .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
      .where(where)
      .orderBy(asc(menuItemsTable.name))
      .limit(limitNum)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(menuItemsTable)
      .where(where),
  ]);

  const total = countResult[0]?.count ?? 0;

  res.json({
    items: items.map((item) => ({
      ...item,
      price: parseFloat(item.price),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

router.post("/menu-items", requireAuth, async (req, res) => {
  const { name, description, price, categoryId, isAvailable } = req.body as {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: number;
    isAvailable?: boolean;
  };

  if (!name || name.trim().length === 0) {
    res.status(400).json({ error: "Bad Request", message: "name is required" });
    return;
  }
  if (price === undefined || price < 0) {
    res.status(400).json({ error: "Bad Request", message: "price must be >= 0" });
    return;
  }
  if (!categoryId) {
    res.status(400).json({ error: "Bad Request", message: "categoryId is required" });
    return;
  }

  const [item] = await db
    .insert(menuItemsTable)
    .values({
      name: name.trim(),
      description: description ?? null,
      price: String(price),
      categoryId,
      isAvailable: isAvailable ?? true,
    })
    .returning();

  const [withCategory] = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .where(eq(menuItemsTable.id, item!.id));

  getIo().emit("menu:updated");

  res.status(201).json({
    ...withCategory,
    price: parseFloat(withCategory!.price),
    createdAt: withCategory!.createdAt.toISOString(),
    updatedAt: withCategory!.updatedAt.toISOString(),
  });
});

router.get("/menu-items/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const [item] = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .where(eq(menuItemsTable.id, id))
    .limit(1);

  if (!item) {
    res.status(404).json({ error: "Not Found", message: "Menu item not found" });
    return;
  }

  res.json({
    ...item,
    price: parseFloat(item.price),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  });
});

router.put("/menu-items/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const { name, description, price, categoryId, isAvailable } = req.body as {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: number;
    isAvailable?: boolean;
  };

  const updateData: Partial<typeof menuItemsTable.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (name !== undefined) updateData.name = name.trim();
  if (description !== undefined) updateData.description = description;
  if (price !== undefined) updateData.price = String(price);
  if (categoryId !== undefined) updateData.categoryId = categoryId;
  if (isAvailable !== undefined) updateData.isAvailable = isAvailable;

  const [updated] = await db
    .update(menuItemsTable)
    .set(updateData)
    .where(eq(menuItemsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not Found", message: "Menu item not found" });
    return;
  }

  const [withCategory] = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .where(eq(menuItemsTable.id, id));

  getIo().emit("menu:updated");

  res.json({
    ...withCategory,
    price: parseFloat(withCategory!.price),
    createdAt: withCategory!.createdAt.toISOString(),
    updatedAt: withCategory!.updatedAt.toISOString(),
  });
});

router.delete("/menu-items/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params["id"] as string);
  if (isNaN(id)) {
    res.status(400).json({ error: "Bad Request", message: "Invalid id" });
    return;
  }

  const [deleted] = await db
    .delete(menuItemsTable)
    .where(eq(menuItemsTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Not Found", message: "Menu item not found" });
    return;
  }

  getIo().emit("menu:updated");

  res.json({ success: true, message: "Menu item deleted" });
});

export default router;
