const express = require("express");
const { authenticate } = require("../middleware/auth");
const { createNotification } = require("../services/notification.service");
const { getPostsByUsername } = require("../services/post.service");
const {
  followUser,
  getSuggestedUsers,
  getUserByUsername,
  isFollowing,
} = require("../services/user.service");

const router = express.Router();

router.get("/suggestions", authenticate, async (req, res, next) => {
  try {
    const users = await getSuggestedUsers(req.user.id);
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.get("/:username", authenticate, async (req, res, next) => {
  try {
    const profile = await getUserByUsername(req.params.username.toLowerCase());

    if (!profile) {
      return res.status(404).json({ message: "User not found." });
    }

    const posts = await getPostsByUsername(profile.username, req.user.id);
    const following = await isFollowing(req.user.id, profile.id);

    res.json({
      profile,
      posts,
      relationship: {
        following,
        isSelf: profile.id === req.user.id,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post("/:username/follow", authenticate, async (req, res, next) => {
  try {
    const profile = await getUserByUsername(req.params.username.toLowerCase());
    if (!profile) {
      return res.status(404).json({ message: "User not found." });
    }

    const result = await followUser(req.user.id, profile.id);

    if (result.following) {
      await createNotification({
        recipient_id: profile.id,
        actor_id: req.user.id,
        type: "follow",
        message: "started following you",
      });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
