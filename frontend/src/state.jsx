import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { createPlan, changeStatus } from "./data/planner.mjs";
import { roleById } from "./catalog";
import quizRaw from "./data/practice.json";
export const quizzes = quizRaw;
export const LIVE = import.meta.env.VITE_DEMO_MODE !== "true";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 120000,
});
api.interceptors.request.use((c) => {
  const token = sessionStorage.getItem("sv-token");
  if (token) c.headers.Authorization = "Bearer " + token;
  return c;
});
const key = "skillvaya-v1";
const initial = {
  plan: null,
  profile: null,
  bookmarks: [],
  projects: {},
  checks: {},
  practice: {},
};
function load() {
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(key) || "{}") };
  } catch {
    return initial;
  }
}
const C = createContext(null);
export const useApp = () => {
  const c = useContext(C);
  if (!c) throw new Error("App provider missing");
  return c;
};
export function AppProvider({ children }) {
  const [state, setState] = useState(() => (LIVE ? initial : load()));
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(
    LIVE && Boolean(sessionStorage.getItem("sv-token")),
  );
  const notify = (m) => setNotice(m);
  useEffect(() => {
    if (!LIVE) localStorage.setItem(key, JSON.stringify(state));
  }, [state]);
  useEffect(() => {
    if (notice) {
      const timeout = setTimeout(() => setNotice(""), 4500);
      return () => clearTimeout(timeout);
    }
  }, [notice]);
  const getLive = async () => {
    const r = await api.get("/me");
    setState({ ...initial, ...r.data });
  };
  useEffect(() => {
    if (LIVE && sessionStorage.getItem("sv-token"))
      getLive()
        .catch(() => {
          sessionStorage.removeItem("sv-token");
          setState(initial);
          notify("Please sign in again to restore your account.");
        })
        .finally(() => setLoading(false));
  }, []);
  const requireProfile = () => {
    if (LIVE && !state.profile)
      throw new Error("Please sign in to save your roadmap.");
  };
  const create = async (roleId, hours, known, preference) => {
    const role = roleById(roleId);
    if (!role) throw new Error("Choose a career path.");
    requireProfile();
    if (LIVE) {
      const r = await api.post("/roadmaps", {
        roleId,
        hours,
        known,
        preference,
      });
      setState((s) => ({ ...s, plan: r.data.plan }));
    } else {
      const plan = createPlan(
        role,
        hours,
        known,
        preference,
        state.plan?.roleId === roleId ? state.plan : null,
      );
      setState((s) => ({
        ...s,
        plan,
        profile: s.profile || { name: "Learner" },
      }));
    }
    notify("Your personal roadmap is ready.");
  };

const status = async (id, status) => {
  if (!state.plan) return false;

  try {
    const next = changeStatus(state.plan, id, status);

    if (LIVE) {
      const r = await api.patch(
        "/roadmaps/" + state.plan.id + "/modules/" + id,
        { status }
      );

      setState(s => ({
        ...s,
        plan: r.data.plan,
      }));
    } else {
      setState(s => ({
        ...s,
        plan: next,
      }));
    }

    notify(
      status === "completed"
        ? "Module completed. Keep going!"
        : "Your roadmap was updated."
    );

    return true;
  } catch (e) {
    notify(errorText(e));
    return false;
  }
};

  const toggleBookmark = async (id) => {
    try {
      requireProfile();
      if (LIVE) {
        const r = await api.post("/bookmarks", { id });
        setState((s) => ({ ...s, bookmarks: r.data.bookmarks }));
      } else
        setState((s) => ({
          ...s,
          bookmarks: s.bookmarks.includes(id)
            ? s.bookmarks.filter((x) => x !== id)
            : [...s.bookmarks, id],
        }));
    } catch (e) {
      notify(errorText(e));
    }
  };
  const saveProject = async (id, record) => {
    try {
      requireProfile();
      for (const value of [record.url, record.repoUrl, record.liveUrl]) {
        if (!value) continue;
        const parsed = new URL(value);
        if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password)
          throw new Error("Enter a valid HTTP or HTTPS project link without credentials.");
      }
      const result = LIVE ? await api.put("/projects/" + id, record) : null;
      const saved = result?.data?.project || record;
      setState((s) => ({ ...s, projects: { ...s.projects, [id]: { ...s.projects[id], ...saved } } }));
      notify("Project progress saved.");
      return true;
    } catch (e) {
      notify(errorText(e));
      return false;
    }
  };
  const saveCheck = async (id, score) => {
    try {
      requireProfile();
      if (LIVE) {
        await api.post("/assessments/self-check", { id, score });
      }
      setState((s) => ({ ...s, checks: { ...s.checks, [id]: score } }));
      notify("Self-check recorded.");
    } catch (e) {
      notify(errorText(e));
    }
  };
  const submitPractice = async (id, answer) => {
    requireProfile();
    const q = quizzes[id];
    if (
      !q ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= q.options.length
    )
      throw new Error("Select a valid answer.");
    let result = { correct: answer === q.answer, explanation: q.explanation };
    if (LIVE) {
      const r = await api.post("/assessments/practice", { id, answer });
      result = r.data;
    }
    setState((s) => ({
      ...s,
      practice: { ...s.practice, [id]: result.correct ? 1 : 0 },
    }));
    return result;
  };
  const login = async (name, email, password, register) => {
    if (!LIVE) {
      setState((s) => ({ ...s, profile: { name: name.trim() || "Learner" } }));
      return;
    }
    const r = await api.post("/auth/" + (register ? "register" : "login"), {
      name,
      email,
      password,
    });
    sessionStorage.setItem("sv-token", r.data.token);
    await getLive();
    notify("Welcome to Skillvaya.");
  };
  const logout = () => {
    sessionStorage.removeItem("sv-token");
    if (LIVE) setState(initial);
    else setState((s) => ({ ...s, profile: null }));
    notify("Signed out.");
  };
  const updateProfile = async (name, hours) => {
    try {
      if (!name.trim()) throw new Error("Enter your name.");
      if (LIVE) {
        const r = await api.patch("/me", { name, hours });
        setState({ ...initial, ...r.data });
      } else
        setState((s) => ({
          ...s,
          profile: { ...s.profile, name },
          plan:
            s.plan && hours
              ? createPlan(
                  roleById(s.plan.roleId),
                  hours,
                  s.plan.steps.filter((x) => x.review).map((x) => x.id),
                  s.plan.preference,
                  s.plan,
                )
              : s.plan,
        }));
      notify("Preferences saved.");
    } catch (e) {
      notify(errorText(e));
    }
  };
  const reset = () => {
    if (LIVE) {
      api
        .delete("/me")
        .then(() => {
          sessionStorage.removeItem("sv-token");
          setState(initial);
          notify("Account deleted.");
        })
        .catch((e) => notify(errorText(e)));
    } else {
      localStorage.removeItem(key);
      setState(initial);
      notify("Local learning data cleared.");
    }
  };
  const exportData = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
    );
    a.download = "skillvaya-learning-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
    notify("Learning progress exported.");
  };
  return (
    <C.Provider
      value={{
        state,
        live: LIVE,
        loading,
        notice,
        notify,
        create,
        status,
        toggleBookmark,
        saveProject,
        saveCheck,
        submitPractice,
        login,
        logout,
        updateProfile,
        reset,
        exportData,
      }}
    >
      {children}
      {notice && (
        <div
          className="fixed bottom-5 right-5 z-50 flex max-w-[min(90vw,420px)] gap-4 items-center bg-[#0d4842] text-white px-5 py-4 rounded-xl shadow-xl text-sm"
          role="status"
        >
          <span>{notice}</span>
          <button
            className="font-bold text-xl px-2"
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}
    </C.Provider>
  );
}
export function errorText(e) {
  if (
    axios.isAxiosError(e) &&
    (!e.response || e.response.status === 502 || e.response.status === 503)
  )
    return "Cannot reach the Skillvaya API. Check that the backend is running and MongoDB is connected.";
  return (
    e?.response?.data?.error ||
    e?.message ||
    "Something went wrong. Please try again."
  );
}
