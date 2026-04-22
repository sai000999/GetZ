const { supabase } = require("../lib/supabase");
const { createNotification } = require("./notification.service");
const { extractHashtags, extractMentions } = require("../utils/content");

function normalizePost(post, currentUserId) {
  const likes = post.likes ?? [];
  const comments = post.comments ?? [];
  const hashtags = (post.post_hashtags ?? []).map((entry) => entry.hashtags?.tag).filter(Boolean);

  return {
    id: post.id,
    content: post.content,
    createdAt: post.created_at,
    updatedAt: post.updated_at,
    author: {
      id: post.author?.id,
      username: post.author?.username,
      displayName: post.author?.display_name ?? post.author?.username,
      bio: post.author?.bio ?? "",
      profilePic: post.author?.profile_pic ?? "",
    },
    likeCount: likes.length,
    commentCount: comments.length,
    likedByViewer: likes.some((like) => like.user_id === currentUserId),
    hashtags,
    comments: comments
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((comment) => ({
        id: comment.id,
        content: comment.content,
        createdAt: comment.created_at,
        author: {
          id: comment.author?.id,
          username: comment.author?.username,
          displayName: comment.author?.display_name ?? comment.author?.username,
          profilePic: comment.author?.profile_pic ?? "",
        },
      })),
  };
}

function postSelect() {
  return `
    id,
    content,
    created_at,
    updated_at,
    author:profiles!posts_user_id_fkey (
      id,
      username,
      display_name,
      bio,
      profile_pic
    ),
    likes:post_likes (
      user_id
    ),
    comments:comments (
      id,
      content,
      created_at,
      author:profiles!comments_user_id_fkey (
        id,
        username,
        display_name,
        profile_pic
      )
    ),
    post_hashtags (
      hashtags (
        tag
      )
    )
  `;
}

async function hydratePosts(query, currentUserId) {
  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []).map((post) => normalizePost(post, currentUserId));
}

async function syncHashtags(postId, content) {
  const tags = extractHashtags(content);

  await supabase.from("post_hashtags").delete().eq("post_id", postId);

  if (!tags.length) {
    return;
  }

  const { data: hashtagRows, error: hashtagError } = await supabase
    .from("hashtags")
    .upsert(tags.map((tag) => ({ tag })), { onConflict: "tag" })
    .select("id, tag");

  if (hashtagError) {
    throw hashtagError;
  }

  const tagMap = new Map(hashtagRows.map((row) => [row.tag, row.id]));
  const { error } = await supabase.from("post_hashtags").insert(
    tags.map((tag) => ({
      post_id: postId,
      hashtag_id: tagMap.get(tag),
    })),
  );

  if (error) {
    throw error;
  }
}

async function notifyMentions(content, actorId, postId, type) {
  const mentions = extractMentions(content);

  for (const username of mentions) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (profile) {
      await createNotification({
        recipient_id: profile.id,
        actor_id: actorId,
        type,
        post_id: postId,
        message: `mentioned you in a ${type === "mention_comment" ? "comment" : "post"}`,
      });
    }
  }
}

async function getFeed({ tab, page, limit, currentUserId }) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  if (tab === "following") {
    const { data: followingRows, error: followingError } = await supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", currentUserId);

    if (followingError) {
      throw followingError;
    }

    const ids = followingRows.map((row) => row.following_id);
    if (!ids.length) {
      return [];
    }

    return hydratePosts(
      supabase
        .from("posts")
        .select(postSelect())
        .in("user_id", ids)
        .order("created_at", { ascending: false })
        .range(from, to),
      currentUserId,
    );
  }

  return hydratePosts(
    supabase
      .from("posts")
      .select(postSelect())
      .order("created_at", { ascending: false })
      .range(from, to),
    currentUserId,
  );
}

async function getPostsByUsername(username, currentUserId, page = 1, limit = 10) {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  if (!profile) {
    return [];
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  return hydratePosts(
    supabase
      .from("posts")
      .select(postSelect())
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .range(from, to),
    currentUserId,
  );
}

async function getPostsByHashtag(tag, currentUserId, page = 1, limit = 10) {
  const { data: hashtag, error: hashtagError } = await supabase
    .from("hashtags")
    .select("id")
    .eq("tag", tag.toLowerCase())
    .maybeSingle();

  if (hashtagError) {
    throw hashtagError;
  }

  if (!hashtag) {
    return [];
  }

  const { data: postRows, error: postRowsError } = await supabase
    .from("post_hashtags")
    .select("post_id")
    .eq("hashtag_id", hashtag.id);

  if (postRowsError) {
    throw postRowsError;
  }

  const ids = postRows.map((row) => row.post_id);
  if (!ids.length) {
    return [];
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  return hydratePosts(
    supabase
      .from("posts")
      .select(postSelect())
      .in("id", ids)
      .order("created_at", { ascending: false })
      .range(from, to),
    currentUserId,
  );
}

async function createPost({ userId, content }) {
  const { data, error } = await supabase
    .from("posts")
    .insert({ user_id: userId, content })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  await syncHashtags(data.id, content);
  await notifyMentions(content, userId, data.id, "mention_post");

  const posts = await hydratePosts(
    supabase.from("posts").select(postSelect()).eq("id", data.id),
    userId,
  );

  return posts[0];
}

async function updatePost({ postId, userId, content }) {
  const { data: post, error: fetchError } = await supabase
    .from("posts")
    .select("id")
    .eq("id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  if (!post) {
    const error = new Error("Post not found.");
    error.statusCode = 404;
    throw error;
  }

  const { error } = await supabase
    .from("posts")
    .update({ content })
    .eq("id", postId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }

  await syncHashtags(postId, content);

  const posts = await hydratePosts(
    supabase.from("posts").select(postSelect()).eq("id", postId),
    userId,
  );

  return posts[0];
}

async function deletePost({ postId, userId }) {
  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

async function toggleLike({ postId, userId }) {
  const { data: existing, error: existingError } = await supabase
    .from("post_likes")
    .select("*")
    .eq("post_id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existing) {
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);

    if (error) {
      throw error;
    }
  } else {
    const { error } = await supabase
      .from("post_likes")
      .insert({ post_id: postId, user_id: userId });

    if (error) {
      throw error;
    }

    const { data: post } = await supabase
      .from("posts")
      .select("user_id")
      .eq("id", postId)
      .maybeSingle();

    if (post) {
      await createNotification({
        recipient_id: post.user_id,
        actor_id: userId,
        type: "like",
        post_id: postId,
        message: "liked your post",
      });
    }
  }

  const posts = await hydratePosts(
    supabase.from("posts").select(postSelect()).eq("id", postId),
    userId,
  );

  return posts[0];
}

async function addComment({ postId, userId, content }) {
  const { data, error } = await supabase
    .from("comments")
    .insert({ post_id: postId, user_id: userId, content })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  const { data: post } = await supabase
    .from("posts")
    .select("user_id")
    .eq("id", postId)
    .maybeSingle();

  if (post) {
    await createNotification({
      recipient_id: post.user_id,
      actor_id: userId,
      type: "comment",
      post_id: postId,
      comment_id: data.id,
      message: "commented on your post",
    });
  }

  await notifyMentions(content, userId, postId, "mention_comment");

  const posts = await hydratePosts(
    supabase.from("posts").select(postSelect()).eq("id", postId),
    userId,
  );

  return posts[0];
}

async function deleteComment({ commentId, userId }) {
  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}

async function getExploreData(currentUserId) {
  const recentPosts = await getFeed({ tab: "global", page: 1, limit: 30, currentUserId });
  const hashtagCounts = recentPosts
    .flatMap((post) => post.hashtags)
    .reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});

  const trending = Object.entries(hashtagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([tag, count]) => ({ tag, count }));

  const { data: suggestedUsers, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, profile_pic, followers_count, following_count, created_at")
    .order("followers_count", { ascending: false })
    .limit(5);

  if (error) {
    throw error;
  }

  return {
    trending,
    suggestedUsers: suggestedUsers.map((item) => ({
      id: item.id,
      username: item.username,
      displayName: item.display_name ?? item.username,
      bio: item.bio ?? "",
      profilePic: item.profile_pic ?? "",
      followersCount: item.followers_count ?? 0,
      followingCount: item.following_count ?? 0,
      createdAt: item.created_at,
    })),
  };
}

async function searchHashtags(query) {
  const { data, error } = await supabase
    .from("hashtags")
    .select("tag")
    .ilike("tag", `%${query}%`)
    .limit(8);

  if (error) {
    throw error;
  }

  return data.map((item) => item.tag);
}

module.exports = {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getExploreData,
  getFeed,
  getPostsByHashtag,
  getPostsByUsername,
  searchHashtags,
  toggleLike,
  updatePost,
};
