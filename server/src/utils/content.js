const MAX_POST_LENGTH = 280;
const MAX_COMMENT_LENGTH = 280;

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeText(value = "") {
  return escapeHtml(value).replace(/\s+/g, " ").trim();
}

function extractHashtags(content) {
  const matches = content.match(/(^|\s)#([a-z0-9_]{2,30})/gi) ?? [];
  return [...new Set(matches.map((match) => match.trim().slice(1).toLowerCase()))];
}

function extractMentions(content) {
  const matches = content.match(/(^|\s)@([a-z0-9_]{3,24})/gi) ?? [];
  return [...new Set(matches.map((match) => match.trim().slice(1).toLowerCase()))];
}

module.exports = {
  MAX_POST_LENGTH,
  MAX_COMMENT_LENGTH,
  sanitizeText,
  extractHashtags,
  extractMentions,
};
