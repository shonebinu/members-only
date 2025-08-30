import type { RequestHandler } from "express";

const redirectIfAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }
  next();
};

const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isUnauthenticated()) {
    req.flash("errors", "Please login to do that operation");
    return res.redirect("/login");
  }
  next();
};

const isAdmin: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated() && req.user.is_admin) {
    next();
  } else {
    req.flash("errors", "Unauthorized access");
    return res.redirect("/");
  }
};

export { redirectIfAuthenticated, isAuthenticated, isAdmin };
