import { Router } from "express";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import {
  updateMeSchema,
  userIdParamsSchema,
} from "../validators/user.validator.js";
import { getPublicProfile, updateMe } from "../controllers/user.controller.js";

const router = Router();

router.patch("/me", protect, validate({ body: updateMeSchema }), updateMe);
router.get("/:id", validate({ params: userIdParamsSchema }), getPublicProfile);

export default router;
