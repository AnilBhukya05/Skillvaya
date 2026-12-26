const statuses = ["not-started", "in-progress", "completed"];
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
export function projectRecord(record = {}) {
  const url = record.url || "";
  let repository = false;
  try {
    repository = /^(github\.com|gitlab\.com|bitbucket\.org)$/i.test(new URL(url).hostname);
  } catch {}
  return {
    status: record.status || "not-started",
    url,
    repoUrl: record.repoUrl ?? (repository ? url : ""),
    liveUrl: record.liveUrl ?? (repository ? "" : url),
    completedSteps: record.completedSteps || [],
  };
}
export function projectUpdate(body, project) {
  if (!project || !body || !statuses.includes(body.status))
    throw new Error("Invalid project details.");
  const result = { status: body.status };
  for (const key of ["url", "repoUrl", "liveUrl"]) {
    if (!own(body, key)) continue;
    const raw = body[key];
    if (typeof raw !== "string" || raw.length > 2000)
      throw new Error("Invalid project link.");
    const value = raw.trim();
    if (value) {
      let parsed;
      try { parsed = new URL(value); } catch {}
      if (!parsed || !["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password)
        throw new Error("Enter a valid HTTP or HTTPS project link without credentials.");
    }
    result[key] = value;
  }
  if (own(body, "completedSteps")) {
    const allowed = new Set(project.steps.map((step) => step.id));
    if (!Array.isArray(body.completedSteps) || body.completedSteps.length > allowed.size ||
      body.completedSteps.some((step) => !allowed.has(step)) ||
      new Set(body.completedSteps).size !== body.completedSteps.length)
      throw new Error("Invalid project checklist.");
    result.completedSteps = body.completedSteps;
  }
  if (own(result, "repoUrl") && own(result, "liveUrl"))
    result.url = result.liveUrl || result.repoUrl;
  return result;
}
