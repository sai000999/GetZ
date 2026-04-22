const { supabase } = require("../lib/supabase");
const { createOrSyncProfile } = require("../services/user.service");

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const {
      data: { user: authUser },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !authUser) {
      return res.status(401).json({ message: "Invalid session." });
    }

    req.user = await createOrSyncProfile(authUser);
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { authenticate };
