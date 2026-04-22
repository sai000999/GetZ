const express = require("express");
const { z } = require("zod");
const { authenticate } = require("../middleware/auth");
const {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getExploreData,
  getFeed,
  getPostsByHashtag,
  toggleLike,
  updatePost,
} = require("../services/post.service");
const { MAX_COMMENT_LENGTH, MAX_POST_LENGTH, sanitizeText } = require("../utils/content");

const router = express.Router();

router.get("/feed", authenticate, async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const tab = req.query.tab === "following" ? "following" : "global";
    const posts = await getFeed({ tab, page, limit: 10, currentUserId: req.user.id });
    res.json({ posts, page });
  } catch (error) {
    next(error);
  }
});

router.get("/explore", authenticate, async (req, res, next) => {
  try {
    const result = await getExploreData(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/hashtags/:tag", authenticate, async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const posts = await getPostsByHashtag(req.params.tag, req.user.id, page, 10);
    res.json({ posts, tag: req.params.tag.toLowerCase(), page });
  } catch (error) {
    next(error);
  }
});

router.post("/", authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ content: z.string().min(1).max(MAX_POST_LENGTH) });
    const parsed = schema.parse(req.body);
    const post = await createPost({
      userId: req.user.id,
      content: sanitizeText(parsed.content),
    });
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

router.patch("/:postId", authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ content: z.string().min(1).max(MAX_POST_LENGTH) });
    const parsed = schema.parse(req.body);
    const post = await updatePost({
      postId: req.params.postId,
      userId: req.user.id,
      content: sanitizeText(parsed.content),
    });
    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete("/:postId", authenticate, async (req, res, next) => {
  try {
    await deletePost({ postId: req.params.postId, userId: req.user.id });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.post("/:postId/likes", authenticate, async (req, res, next) => {
  try {
    const post = await toggleLike({ postId: req.params.postId, userId: req.user.id });
    res.json({ post });
  } catch (error) {
    next(error);
  }
});

router.post("/:postId/comments", authenticate, async (req, res, next) => {
  try {
    const schema = z.object({ content: z.string().min(1).max(MAX_COMMENT_LENGTH) });
    const parsed = schema.parse(req.body);
    const post = await addComment({
      postId: req.params.postId,
      userId: req.user.id,
      content: sanitizeText(parsed.content),
    });
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete("/:postId/comments/:commentId", authenticate, async (req, res, next) => {
  try {
    await deleteComment({ commentId: req.params.commentId, userId: req.user.id });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
