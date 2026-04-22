const express = require("express");
const { authenticate } = require("../middleware/auth");
const { searchHashtags } = require("../services/post.service");
const { searchUsers } = require("../services/user.service");

const router = express.Router();

router.get("/", authenticate, async (req, res, next) => {
  try {
    const query = String(req.query.q ?? "").trim().toLowerCase();

    if (!query) {
      return res.json({ users: [], hashtags: [] });
    }

    const [users, hashtags] = await Promise.all([
      searchUsers(query),
      searchHashtags(query.replace(/^#/, "")),
    ]);

    res.json({ users, hashtags });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
