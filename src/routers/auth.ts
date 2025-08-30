import { Router } from "express";

import {
  login,
  logout,
  renderLoginForm,
  renderSignupForm,
  signup,
} from "../controllers/auth.js";
import { redirectIfAuthenticated } from "../middlewares/auth.js";

const authRouter = Router();

authRouter.get("/signup", redirectIfAuthenticated, renderSignupForm);

authRouter.post("/signup", signup);

authRouter.get("/login", redirectIfAuthenticated, renderLoginForm);

authRouter.post("/login", login);

authRouter.get("/logout", logout);

export default authRouter;
