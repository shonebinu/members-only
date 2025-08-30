import { Router } from "express";

import {
  createMessage,
  deleteMessage,
  displayMessages,
  joinClub,
  renderClubJoinForm,
  renderMessageForm,
} from "../controllers/messages.js";
import { isAdmin, isAuthenticated } from "../middlewares/auth.js";

const messagesRouter = Router();

messagesRouter.get("/", displayMessages);

messagesRouter.get("/new", isAuthenticated, renderMessageForm);

messagesRouter.post("/new", isAuthenticated, createMessage);

messagesRouter.get("/join", isAuthenticated, renderClubJoinForm);

messagesRouter.post("/join", isAuthenticated, joinClub);

messagesRouter.get("/delete/:msg_id", isAdmin, deleteMessage);

export default messagesRouter;
