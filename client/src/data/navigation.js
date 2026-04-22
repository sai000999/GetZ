import { Bell, Compass, House, UserRound } from "lucide-react";

export const navigation = [
  { to: "/", label: "Home", icon: House },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile/me", label: "Profile", icon: UserRound, dynamicProfile: true },
];
