import { Router, type IRouter } from "express";
import healthRouter from "./health";
import worldsRouter from "./worlds";
import pollsRouter from "./polls";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(worldsRouter);
router.use(pollsRouter);
router.use(adminRouter);

export default router;
