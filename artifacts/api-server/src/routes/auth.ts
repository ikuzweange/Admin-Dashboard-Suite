import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { adminsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/jwt.js";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth.js";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "Bad Request", message: "username and password are required" });
    return;
  }

  const [admin] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.username, username))
    .limit(1);

  if (!admin) {
    res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
    return;
  }

  const token = signToken({ adminId: admin.id, username: admin.username });

  res.json({
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      createdAt: admin.createdAt.toISOString(),
    },
  });
});

router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  const adminInfo = req.admin!;
  const [admin] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.id, adminInfo.adminId))
    .limit(1);

  if (!admin) {
    res.status(401).json({ error: "Unauthorized", message: "Admin not found" });
    return;
  }

  res.json({
    id: admin.id,
    username: admin.username,
    createdAt: admin.createdAt.toISOString(),
  });
});

export default router;
