import passport from "passport";
import { Strategy as LocalStrategy, type VerifyFunction } from "passport-local";

import pool from "../db/pool.js";
import { validatePassword } from "../utils/passwordUtils.js";

const verify: VerifyFunction = async (email, password, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    const user = rows[0];

    if (!user) {
      return done(null, false, { message: "Invalid credentials" });
    }

    const isValid = await validatePassword(password, user.password_hash);

    if (!isValid) {
      return done(null, false, { message: "Invalid credentials" });
    }
    return done(null, user);
  } catch (err) {
    return done(err);
  }
};

passport.use(
  new LocalStrategy(
    { usernameField: "email", passwordField: "password" },
    verify,
  ),
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [
      id,
    ]);
    const user = rows[0];

    done(null, user);
  } catch (err) {
    done(err);
  }
});
