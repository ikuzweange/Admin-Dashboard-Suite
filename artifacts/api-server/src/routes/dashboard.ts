import { Router } from "express";
import { db } from "@workspace/db";
import { menuItemsTable, categoriesTable } from "@workspace/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res) => {
  const [categoriesCount, itemsStats, recentItems] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(categoriesTable),
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`sum(case when is_available then 1 else 0 end)::int`,
        inactive: sql<number>`sum(case when not is_available then 1 else 0 end)::int`,
      })
      .from(menuItemsTable),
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
      .orderBy(desc(menuItemsTable.createdAt))
      .limit(5),
  ]);

  res.json({
    totalCategories: categoriesCount[0]?.count ?? 0,
    totalItems: itemsStats[0]?.total ?? 0,
    activeItems: itemsStats[0]?.active ?? 0,
    inactiveItems: itemsStats[0]?.inactive ?? 0,
    recentItems: recentItems.map((item) => ({
      ...item,
      price: parseFloat(item.price),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  });
});

export default router;
