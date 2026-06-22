import { Router } from "express";
import { db } from "@workspace/db";
import { menuItemsTable, categoriesTable } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";

const router = Router();

router.get("/menu", async (_req, res) => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.name));

  const items = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .where(eq(menuItemsTable.isAvailable, true))
    .orderBy(asc(menuItemsTable.name));

  const result = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    description: cat.description ?? null,
    sortOrder: cat.sortOrder,
    items: items
      .filter((item) => item.categoryId === cat.id)
      .map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description ?? null,
        price: parseFloat(item.price),
        categoryId: item.categoryId,
        categoryName: cat.name,
        isAvailable: item.isAvailable,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
  }));

  res.json(result);
});

export default router;
