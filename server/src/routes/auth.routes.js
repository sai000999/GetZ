const express = require("express");
const { authenticate } = require("../middleware/auth");
const { sanitizeText } = require("../utils/content");
const {
  getUserRecordByUsername,
  normalizeUsername,
  updateProfile,
} = require("../services/user.service");
const { z } = require("zod");

const router = express.Router();

router.get("/me", authenticate, async (req, res) => {
  res.json({ user: req.user });
});

router.post("/sync", authenticate, async (req, res) => {
  res.status(201).json({ user: req.user });
});

router.patch("/me", authenticate, async (req, res, next) => {
  try {
    const updateSchema = z.object({
      username: z.string().trim().min(3).max(24).regex(/^[a-z0-9_]+$/i).optional(),
      displayName: z.string().trim().min(1).max(40).optional(),
      bio: z.string().max(160).optional(),
      profilePic: z.string().url().or(z.literal("")).optional(),
    });

    const data = updateSchema.parse(req.body);
    const payload = {};

    if (typeof data.username === "string") {
      const normalizedUsername = normalizeUsername(data.username);
      const existing = await getUserRecordByUsername(normalizedUsername);

      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ message: "That username is already taken." });
      }

      payload.username = normalizedUsername;
    }

    if (typeof data.displayName === "string") {
      payload.display_name = sanitizeText(data.displayName).slice(0, 40);
    }

    if (typeof data.bio === "string") {
      payload.bio = sanitizeText(data.bio);
    }

    if (typeof data.profilePic === "string") {
      payload.profile_pic = data.profilePic;
    }

    const user = await updateProfile(req.user.id, payload);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
