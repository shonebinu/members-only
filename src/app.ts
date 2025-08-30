import "dotenv/config";
import path from "node:path";
import passport from "passport";

import flash from "connect-flash";
import connectPgSimple from "connect-pg-simple";
import express, { type ErrorRequestHandler } from "express";
import session from "express-session";

import "./config/passport.js";
import pool from "./db/pool.js";
import authRouter from "./routers/auth.js";
import messagesRouter from "./routers/messages.js";

const pgSession = connectPgSimple(session);

const app = express();

app.set("views", path.join(import.meta.dirname, "../views"));
app.set("view engine", "ejs");

app.use(express.static(path.join(import.meta.dirname, "../public")));
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 30, // Equals 30 day
    },
    store: new pgSession({
      pool: pool,
      tableName: "session",
      createTableIfMissing: true,
    }),
  }),
);
app.use(flash());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.messages = req.flash();
  res.locals.isAuth = req.isAuthenticated();
  res.locals.user = req.user;
  next();
});

app.use(authRouter);
app.use(messagesRouter);

app.use((req, res) => {
  res.status(404).render("404", { url: req.originalUrl });
});

const errorRequestHandler: ErrorRequestHandler = (err, req, res, next) => {
  res.status(err.status || 500).render("error", {
    message: err.message || "Internal Server Error",
  });
};

app.use(errorRequestHandler);

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Members Only - listening on port ${PORT}`);
});
