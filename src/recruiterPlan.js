import { useCallback, useEffect, useState } from "react";

// Shared CT-token plan state for recruiter screens.
// Any screen that spends tokens calls refreshPlan() (or fires the "ct:refresh" event) so the balance updates everywhere.

export function refreshPlanEverywhere() {
  window.dispatchEvent(new Event("ct:refresh"));
}

export function useRecruiterPlan(apiBase, token) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!token) return;
    fetch(`${apiBase}/recruiter/plan`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(d.detail || "Couldn't load your package");
        return d;
      })
      .then((d) => { setData(d); setError(""); })
      .catch((e) => setError(e.message));
  }, [apiBase, token]);

  useEffect(() => {
    load();
    window.addEventListener("ct:refresh", load);
    return () => window.removeEventListener("ct:refresh", load);
  }, [load]);

  return { data, plan: data?.plan || null, error, refresh: load };
}

// Which recruiter tab needs which package feature
export const TAB_FEATURE = {
  searchCandidates: "search",
  postJob: "post_jobs",
  recruiterInterviews: "interviews",
  campusExploration: "campus",
};
