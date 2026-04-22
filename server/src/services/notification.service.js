const { supabase } = require("../lib/supabase");

async function createNotification(payload) {
  if (payload.recipient_id === payload.actor_id) {
    return null;
  }

  const { error } = await supabase.from("notifications").insert(payload);

  if (error) {
    throw error;
  }

  return true;
}

async function getNotifications(userId) {
  const { data, error } = await supabase
    .from("notifications")
    .select(`
      id,
      type,
      is_read,
      message,
      created_at,
      actor:profiles!notifications_actor_id_fkey (id, username, display_name, profile_pic),
      post:posts (id, content)
    `)
    .eq("recipient_id", userId)
    .order("created_at", { ascending: false })
    .limit(25);

  if (error) {
    throw error;
  }

  return data.map((item) => ({
    id: item.id,
    type: item.type,
    isRead: item.is_read,
    message: item.message,
    createdAt: item.created_at,
    actor: item.actor,
    post: item.post,
  }));
}

async function markNotificationsRead(userId) {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("recipient_id", userId)
    .eq("is_read", false);

  if (error) {
    throw error;
  }
}

module.exports = { createNotification, getNotifications, markNotificationsRead };
