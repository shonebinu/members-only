import type { RequestHandler } from "express";
import asyncHandler from "express-async-handler";
import { body, validationResult } from "express-validator";

import db from "../db/quries.js";

const CLUB_JOIN_CODE = "god";

const validateMessageTitle: RequestHandler = body("title")
  .trim()
  .notEmpty()
  .withMessage("Message title shouldn't be empty")
  .isLength({ max: 255 })
  .withMessage("Message title should be of maximum 255 characters");

const validateMessageBody: RequestHandler = body("body")
  .trim()
  .notEmpty()
  .withMessage("Message Body shouldn't be empty");

const displayMessages: RequestHandler = asyncHandler(async (req, res) => {
  const messages = await db.readMessages();
  res.render("messages", { user_messages: messages });
});

const renderMessageForm: RequestHandler = (req, res) => {
  res.render("new-message");
};

const createMessage: RequestHandler[] = [
  validateMessageTitle,
  validateMessageBody,
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash(
        "errors",
        errors.array().map((err) => err.msg),
      );
      return res.redirect("/new");
    }

    const { title, body } = req.body;
    const user_id = req.user?.id;

    if (!user_id) {
      throw new Error("User isn't logged in");
    }

    await db.createMessage(user_id, title, body);

    req.flash("success", "Successfully created new message");
    res.redirect("/");
  }),
];

const renderClubJoinForm: RequestHandler = (req, res) => {
  res.render("club-join");
};

const joinClub: RequestHandler = asyncHandler(async (req, res) => {
  const { code } = req.body;

  if (code !== CLUB_JOIN_CODE) {
    req.flash("errors", "The given secret code is wrong");
    return res.redirect("/join");
  }

  const user_id = req.user?.id;

  if (!user_id) {
    throw new Error("User isn't logged in");
  }

  await db.joinClub(user_id);

  req.flash("success", "Successfully joined the club");
  res.redirect("/");
});

const deleteMessage: RequestHandler = asyncHandler(async (req, res) => {
  const { msg_id } = req.params;

  await db.deleteMessage(Number(msg_id));

  req.flash("success, Successfully deleted the message");

  res.redirect("/");
});

export {
  renderMessageForm,
  displayMessages,
  createMessage,
  renderClubJoinForm,
  deleteMessage,
  joinClub,
};
