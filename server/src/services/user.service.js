const { supabase } = require("../lib/supabase");

function mapUser(record) {
  if (!record) {
    return null;
  }

  return {
    id: record.id,
    username: record.username,
    email: record.email,
    displayName: record.display_name ?? record.username,
    bio: record.bio ?? "",
    profilePic: record.profile_pic ?? "",
    followersCount: record.followers_count ?? 0,
    followingCount: record.following_count ?? 0,
    createdAt: record.created_at,
  };
}

async function getUserById(id) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return mapUser(data);
}

async function getUserByEmail(email) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

async function getUserByUsernameOrRecord(username) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

async function createUser(user) {
  const { data, error } = await supabase
    .from("profiles")
    .insert(user)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapUser(data);
}

function normalizeUsername(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .slice(0, 24);
}

async function createOrSyncProfile(authUser) {
  const usernameFromMeta = authUser.user_metadata?.username;
  const email = authUser.email?.toLowerCase() ?? "";
  const fallbackUsername = email ? email.split("@")[0] : `user_${authUser.id.slice(0, 8)}`;
  const desiredUsername = normalizeUsername(usernameFromMeta || fallbackUsername) || `user_${authUser.id.slice(0, 8)}`;
  const desiredDisplayName = String(authUser.user_metadata?.display_name || usernameFromMeta || fallbackUsername).slice(0, 40);

  const existingById = await getUserById(authUser.id);
  if (existingById) {
    const updates = {};

    if (email && existingById.email !== email) {
      updates.email = email;
    }

    if (!existingById.username && desiredUsername) {
      updates.username = desiredUsername;
    }

    if (!existingById.displayName && desiredDisplayName) {
      updates.display_name = desiredDisplayName;
    }

    if (Object.keys(updates).length) {
      return updateProfile(authUser.id, updates);
    }

    return existingById;
  }

  let username = desiredUsername;
  let suffix = 1;

  while (await getUserByUsername(username)) {
    const base = desiredUsername.slice(0, Math.max(1, 24 - String(suffix).length - 1));
    username = `${base}_${suffix}`;
    suffix += 1;
  }

  return createUser({
    id: authUser.id,
    username,
    email,
    display_name: desiredDisplayName || username,
    bio: "Here for calmer conversations.",
    profile_pic: "",
  });
}

async function updateProfile(id, payload) {
  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapUser(data);
}

async function getUserByUsername(username) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return mapUser(data);
}

async function getUserRecordByUsername(username) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

async function isFollowing(followerId, followingId) {
  const { data, error } = await supabase
    .from("follows")
    .select("*")
    .eq("follower_id", followerId)
    .eq("following_id", followingId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return Boolean(data);
}

async function updateFollowCounts(userId, key, delta) {
  const user = await getUserById(userId);
  const nextValue = Math.max(0, (user?.[key] ?? 0) + delta);
  const dbKey = key === "followersCount" ? "followers_count" : "following_count";

  await supabase.from("profiles").update({ [dbKey]: nextValue }).eq("id", userId);
}

async function followUser(followerId, followingId) {
  const alreadyFollowing = await isFollowing(followerId, followingId);

  if (alreadyFollowing) {
    const { error } = await supabase
      .from("follows")
      .delete()
      .eq("follower_id", followerId)
      .eq("following_id", followingId);

    if (error) {
      throw error;
    }

    await updateFollowCounts(followerId, "followingCount", -1);
    await updateFollowCounts(followingId, "followersCount", -1);

    return { following: false };
  }

  const { error } = await supabase
    .from("follows")
    .insert({ follower_id: followerId, following_id: followingId });

  if (error) {
    throw error;
  }

  await updateFollowCounts(followerId, "followingCount", 1);
  await updateFollowCounts(followingId, "followersCount", 1);

  return { following: true };
}

async function getSuggestedUsers(currentUserId) {
  const { data: followingRows, error: followingError } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", currentUserId);

  if (followingError) {
    throw followingError;
  }

  const excludedIds = [currentUserId, ...followingRows.map((row) => row.following_id)];
  const excludedCsv = excludedIds.map((id) => `"${id}"`).join(",");
  const query = supabase
    .from("profiles")
    .select("*")
    .order("followers_count", { ascending: false })
    .limit(5);

  const { data, error } = excludedCsv
    ? await query.not("id", "in", `(${excludedCsv})`)
    : await query;

  if (error) {
    throw error;
  }

  return data.map(mapUser);
}

async function searchUsers(query) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .or(`username.ilike.%${query}%,bio.ilike.%${query}%`)
    .order("followers_count", { ascending: false })
    .limit(8);

  if (error) {
    throw error;
  }

  return data.map(mapUser);
}

module.exports = {
  createOrSyncProfile,
  createUser,
  followUser,
  getSuggestedUsers,
  getUserById,
  getUserRecordByUsername,
  getUserByUsername,
  getUserByEmail,
  getUserByUsernameOrRecord,
  isFollowing,
  mapUser,
  normalizeUsername,
  searchUsers,
  updateProfile,
};
