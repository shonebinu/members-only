import passport, { type AuthenticateCallback } from "passport";

import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";
import { body, validationResult } from "express-validator";

import db from "../db/quries.js";
import { generatePassword } from "../utils/passwordUtils.js";

const validateName: RequestHandler = body("name")
  .trim()
  .notEmpty()
  .withMessage("Name shouldn't be empty")
  .isLength({ max: 255 })
  .withMessage("Name should be of maximum 255 characters");

const validateEmail: RequestHandler = body("email")
  .trim()
  .notEmpty()
  .isEmail()
  .withMessage("Should be a valid email address")
  .isLength({ max: 255 })
  .withMessage("Email should be of maximum 255 characters");

const validatePassword: RequestHandler = body("password")
  .trim()
  .notEmpty()
  .isLength({ min: 8, max: 128 })
  .withMessage("Password must be between 8 and 128 characters long");

const validateConfirmPassword: RequestHandler = body("confirm_password")
  .custom((value, { req }) => value === req.body.password)
  .withMessage("Passwords do not match");

const renderSignupForm: RequestHandler = async (req, res) => {
  res.render("signup");
};

const signup: RequestHandler[] = [
  validateName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash(
        "errors",
        errors.array().map((err) => err.msg),
      );
      return res.redirect("/signup");
    }

    try {
      const { name, email, password } = req.body;

      const hashedPassword = await generatePassword(password);
      await db.createUser(name, email, hashedPassword);

      req.flash("success", "Signup successful! Please log in.");
      res.redirect("/login");
    } catch (error) {
      // Postgres duplicate error
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
      ) {
        req.flash("errors", "Email is already registered.");
        return res.redirect("/signup");
      }

      return next(error);
    }
  },
];

const renderLoginForm: RequestHandler = (req, res) => {
  res.render("login");
};

const login: RequestHandler = (req, res, next) => {
  const done: AuthenticateCallback = (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      const message =
        typeof info === "object" &&
        info !== null &&
        "message" in info &&
        typeof info.message === "string"
          ? info.message
          : "Invalid credentials";

      req.flash("errors", message);
      return res.redirect("/login");
    }

    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.redirect("/");
    });
  };

  passport.authenticate("local", done)(req, res, next);
};

const logout: RequestHandler = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
};

export { renderSignupForm, signup, renderLoginForm, login, logout };
