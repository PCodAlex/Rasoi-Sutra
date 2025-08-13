import { Router } from "express";
import {
  getRecipes,
  getRecipeDetails,
} from "../controllers/recipe.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeAccessPermissions } from "../middlewares/access.middleware.js";
import { Role } from "../entities/user.js";

const router = Router();

router.get("/", verifyJWT, authorizeAccessPermissions(Role.USER), getRecipes);

router.get(
  "/recipe-details/:id",
  verifyJWT,
  authorizeAccessPermissions(Role.USER),
  getRecipeDetails,
);

export default router;
