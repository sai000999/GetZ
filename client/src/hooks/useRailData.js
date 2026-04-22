import { useEffect, useState } from "react";
import { http } from "../api/http";

export function useRailData() {
  const [railData, setRailData] = useState({ trending: [], suggestedUsers: [] });

  useEffect(() => {
    http
      .get("/posts/explore")
      .then((response) => setRailData(response.data))
      .catch(() => setRailData({ trending: [], suggestedUsers: [] }));
  }, []);

  return railData;
}
