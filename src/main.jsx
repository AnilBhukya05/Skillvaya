import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AppProvider } from "./state";
import { PublicLayout, AppLayout, Empty } from "./components/Shared";
import Learning from "./pages/Learning";
import Feedback from "./pages/Feedback";
import {
  Home,
  Explore,
  PublicRoadmap,
  Resources,
  Onboarding,
  About,
  Info,
} from "./pages/Public";
import Auth from "./pages/Auth";
import {
  Dashboard,
  Roadmap,
  ModuleDetail,
  Assessment,
  Projects,
  Progress,
  Settings,
} from "./pages/Workspace";
import "./styles.css";
function ScrollTop() {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [loc.pathname]);
  return null;
}
function App() {
  return (
    <HashRouter>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <ScrollTop />
          <a
            href="#main"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("main")?.focus();
            }}
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-brand focus:text-white focus:p-3"
          >
            Skip to content
          </a>
          <Routes>
            <Route path="/login" element={<Auth key="login" />} />
            <Route path="/signup" element={<Auth key="signup" register />} />
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="explore" element={<Explore />} />
              <Route path="roadmaps/:slug" element={<PublicRoadmap />} />
              <Route path="resources" element={<Resources />} />
              <Route path="onboarding" element={<Onboarding />} />
              <Route path="about" element={<About />} />
              <Route path="privacy" element={<Info kind="privacy" />} />
              <Route path="terms" element={<Info kind="terms" />} />
              <Route path="contact" element={<Feedback />} />
              <Route
                path="*"
                element={
                  <div className="p-8">
                    <Empty title="We couldn't find that page" />
                  </div>
                }
              />
            </Route>
            <Route path="app" element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="roadmap" element={<Roadmap />} />
              <Route
                path="roadmap/module/:moduleId"
                element={<ModuleDetail />}
              />
              <Route path="learn/:moduleId" element={<Learning />} />
              <Route path="assessments/:moduleId" element={<Assessment />} />
              <Route path="projects" element={<Projects />} />
              <Route path="progress" element={<Progress />} />
              <Route path="resources" element={<Resources inside />} />
              <Route
                path="bookmarks"
                element={<Resources inside bookmarks />}
              />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </AppProvider>
      </MotionConfig>
    </HashRouter>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
