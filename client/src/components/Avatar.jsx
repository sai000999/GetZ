export function Avatar({ user, size = "md", className = "" }) {
  const label = user?.displayName || user?.username || "User";
  const initials = label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

  const sizes = {
    sm: "h-9 w-9 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-20 w-20 text-xl",
  };

  if (user?.profilePic) {
    return (
      <img
        src={user.profilePic}
        alt={label}
        className={`rounded-full border border-neon/20 object-cover shadow-neon ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full border border-neon/20 bg-neon/10 font-semibold text-neon shadow-neon ${sizes[size]} ${className}`}
      aria-label={label}
    >
      {initials}
    </div>
  );
}
