import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import categoriesRouter from "./categories.js";
import menuItemsRouter from "./menuItems.js";
import menuRouter from "./menu.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(menuItemsRouter);
router.use(menuRouter);
router.use(dashboardRouter);

export default router;
