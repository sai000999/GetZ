const express = require("express");
const { authenticate } = require("../middleware/auth");
const {
  getNotifications,
  markNotificationsRead,
} = require("../services/notification.service");

const router = express.Router();

router.get("/", authenticate, async (req, res, next) => {
  try {
    const notifications = await getNotifications(req.user.id);
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
});

router.patch("/read", authenticate, async (req, res, next) => {
  try {
    await markNotificationsRead(req.user.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
