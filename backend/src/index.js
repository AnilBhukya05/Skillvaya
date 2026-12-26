import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fs from "node:fs";
import { learningRouter } from "./learning.js";
import { createPlan, changeStatus, progressOf } from "../data/planner.mjs";
import { projectRecord, projectUpdate } from "./project-progress.js";
import { feedbackRouter } from "./feedback.js";
dotenv.config();
const rawCatalog = JSON.parse(
  fs.readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"),
);
const projectGuides = JSON.parse(fs.readFileSync(new URL("../data/projectGuides.json", import.meta.url), "utf8"));
const catalog = rawCatalog.map((role) => ({ ...role, projects: projectGuides[role.id] || role.projects }));
const findRole = (id) => catalog.find((r) => r.id === id);
const quizzes = JSON.parse(
  fs.readFileSync(new URL("../data/practice.json", import.meta.url), "utf8"),
);
const MONGO = process.env.MONGODB_URI,
  SECRET = process.env.JWT_SECRET;
if (!MONGO || !SECRET || SECRET.length < 32) {
  console.error(
    "Set MONGODB_URI and a strong JWT_SECRET (at least 32 characters). See README.",
  );
  process.exit(1);
}
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((x) => x.trim().replace(/\/+$/, ""));
app.use(
  cors({
    origin(origin, cb) {
      cb(null, !origin || origins.includes(origin));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "60kb" }));
app.use(
  rateLimit({
    windowMs: 60000,
    limit: 180,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
const Schema = mongoose.Schema;
const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, maxlength: 80 },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);
const stepSchema = new Schema(
  {
    id: { type: String, required: true },
    status: {
      type: String,
      enum: ["not-started", "in-progress", "completed", "review"],
      required: true,
    },
    week: Number,
    review: Boolean,
    effort: Number,
    originalHours: Number,
    prerequisites: [String],
  },
  { _id: false },
);
const planSchema = new Schema(
  {
    id: { type: String, required: true },
    roleId: String,
    hours: { type: Number, min: 2, max: 40 },
    preference: String,
    steps: [stepSchema],
    createdAt: String,
  },
  { _id: false },
);
const roadmapSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      unique: true,
      index: true,
    },
    plan: planSchema,
  },
  { timestamps: true },
);
const bookmarkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    resourceId: { type: String, required: true },
  },
  { timestamps: true },
);
bookmarkSchema.index({ userId: 1, resourceId: 1 }, { unique: true });
const projectSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    projectId: String,
    status: { type: String, enum: ["not-started", "in-progress", "completed"] },
    url: { type: String, maxlength: 2000 },
    repoUrl: { type: String, maxlength: 2000 },
    liveUrl: { type: String, maxlength: 2000 },
    completedSteps: { type: [String], default: undefined },
  },
  { timestamps: true },
);
projectSchema.index({ userId: 1, projectId: 1 }, { unique: true });
const checkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    moduleId: String,
    score: { type: Number, min: 0, max: 3 },
  },
  { timestamps: true },
);
checkSchema.index({ userId: 1, moduleId: 1 }, { unique: true });
const practiceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    moduleId: String,
    correct: Boolean,
  },
  { timestamps: true },
);
practiceSchema.index({ userId: 1, moduleId: 1 }, { unique: true });
const Practice = mongoose.model("PracticeResult", practiceSchema);
const User = mongoose.model("User", userSchema),
  Roadmap = mongoose.model("UserRoadmap", roadmapSchema),
  Bookmark = mongoose.model("Bookmark", bookmarkSchema),
  Project = mongoose.model("UserProject", projectSchema),
  Check = mongoose.model("LearningReflection", checkSchema);
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status });
const auth = wrap(async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;
    if (!token) throw new Error();
    const payload = jwt.verify(token, SECRET, {
      algorithms: ["HS256"],
      issuer: "skillvaya",
    });
    if (!mongoose.isValidObjectId(payload.sub)) throw new Error();
    req.userId = payload.sub;
  } catch {
    return res
      .status(401)
      .json({ error: "Sign in to access your learning account." });
  }
  if (!(await User.exists({ _id: req.userId })))
    return res.status(401).json({ error: "Account not found. Sign in again." });
  next();
});
const tokenFor = (user) =>
  jwt.sign({}, SECRET, {
    subject: String(user._id),
    issuer: "skillvaya",
    expiresIn: "2h",
    algorithm: "HS256",
  });
const cleanName = (name) =>
  typeof name === "string" &&
  name.trim().length > 0 &&
  name.trim().length <= 80;
const validEmail = (email) =>
  typeof email === "string" &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validPassword = (p) =>
  typeof p === "string" &&
  Buffer.byteLength(p) >= 8 &&
  Buffer.byteLength(p) <= 72;
const validResource = (id) =>
  catalog.some((r) => r.modules.some((m) => r.id + ":" + m.id === id));
const findProject = (id) => catalog.flatMap((r) => r.projects.map((p) => ({ ...p, key: r.id + ":" + p.id }))).find((p) => p.key === id);
const authLimiter = rateLimit({
  windowMs: 15 * 60000,
  limit: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});
async function accountState(id) {
  const user = await User.findById(id);
  if (!user) throw fail(401, "Account not found.");
  const [roadmap, bookmarks, projects, checks, practice] = await Promise.all([
    Roadmap.findOne({ userId: id }).lean(),
    Bookmark.find({ userId: id }).lean(),
    Project.find({ userId: id }).lean(),
    Check.find({ userId: id }).lean(),
    Practice.find({ userId: id }).lean(),
  ]);
  return {
    profile: { name: user.name, email: user.email },
    plan: roadmap?.plan || null,
    bookmarks: bookmarks.map((b) => b.resourceId),
    projects: Object.fromEntries(
      projects.map((p) => [
        p.projectId,
        projectRecord(p),
      ]),
    ),
    checks: Object.fromEntries(checks.map((c) => [c.moduleId, c.score])),
    practice: Object.fromEntries(
      practice.map((c) => [c.moduleId, c.correct ? 1 : 0]),
    ),
  };
}
app.get("/api/health", (_, res) =>
  res.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  }),
);
app.get("/api/careers", (_, res) =>
  res.json(
    catalog.map((r) => ({
      ...r,
      modules: r.modules.map((m) => ({
        id: m.id,
        name: m.name,
        hours: m.hours,
      })),
    })),
  ),
);
app.get("/api/careers/:id/roadmap", (req, res) => {
  const role = findRole(req.params.id);
  if (!role) return res.status(404).json({ error: "Career not found." });
  res.json(role);
});
app.get("/api/resources", (_, res) =>
  res.json(
    catalog.flatMap((r) =>
      r.modules.map((m) => ({
        id: r.id + ":" + m.id,
        roleId: r.id,
        title: m.resource,
        url: m.url,
        module: m.name,
      })),
    ),
  ),
);
app.post(
  "/api/auth/register",
  authLimiter,
  wrap(async (req, res) => {
    const { name, email, password } = req.body;
    if (!cleanName(name) || !validEmail(email) || !validPassword(password))
      throw fail(400, "Enter a valid name, email and password (8–72 bytes).");
    const exists = await User.exists({ email: email.toLowerCase().trim() });
    if (exists)
      throw fail(409, "Unable to register this email. Try signing in.");
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ token: tokenFor(user) });
  }),
);
app.post(
  "/api/auth/login",
  authLimiter,
  wrap(async (req, res) => {
    const { email, password } = req.body;
    if (!validEmail(email) || !validPassword(password))
      throw fail(401, "Email or password is incorrect.");
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      throw fail(401, "Email or password is incorrect.");
    res.json({ token: tokenFor(user) });
  }),
);
app.get(
  "/api/me",
  auth,
  wrap(async (req, res) => res.json(await accountState(req.userId))),
);
app.patch(
  "/api/me",
  auth,
  wrap(async (req, res) => {
    const { name, hours } = req.body;
    if (
      !cleanName(name) ||
      (hours !== undefined &&
        (!Number.isInteger(hours) || hours < 2 || hours > 40))
    )
      throw fail(400, "Check your name and weekly hours.");
    await User.updateOne({ _id: req.userId }, { $set: { name: name.trim() } });
    const current = await Roadmap.findOne({ userId: req.userId });
    if (current && hours) {
      const p = current.plan.toObject();
      current.plan = createPlan(
        findRole(p.roleId),
        hours,
        p.steps.filter((s) => s.review).map((s) => s.id),
        p.preference,
        p,
      );
      await current.save();
    }
    res.json(await accountState(req.userId));
  }),
);
app.delete(
  "/api/me",
  auth,
  wrap(async (req, res) => {
    await Promise.all([
      Roadmap.deleteMany({ userId: req.userId }),
      Bookmark.deleteMany({ userId: req.userId }),
      Project.deleteMany({ userId: req.userId }),
      Check.deleteMany({ userId: req.userId }),
      Practice.deleteMany({ userId: req.userId }),
      // Remove any legacy Career Insights results only when their owner deletes their account.
      mongoose.connection.collection("careerdiagnostics").deleteMany({ userId: new mongoose.Types.ObjectId(req.userId) }),
    ]);
    await User.deleteOne({ _id: req.userId });
    res.json({ ok: true });
  }),
);
app.post(
  "/api/roadmaps",
  auth,
  wrap(async (req, res) => {
    const { roleId, hours, known = [], preference = "Mixed" } = req.body;
    const role = findRole(roleId);
    if (
      !role ||
      !Number.isInteger(hours) ||
      hours < 2 ||
      hours > 40 ||
      !Array.isArray(known) ||
      known.length > role.modules.length ||
      known.some((id) => !role.modules.some((m) => m.id === id)) ||
      !["Mixed", "Documentation", "Video", "Practical exercises"].includes(
        preference,
      )
    )
      throw fail(400, "Invalid roadmap preferences.");
    const prior = await Roadmap.findOne({ userId: req.userId }).lean();
    const previous = prior?.plan?.roleId === roleId ? prior.plan : null;
    const plan = createPlan(role, hours, known, preference, previous);
    await Roadmap.updateOne(
      { userId: req.userId },
      { $set: { plan } },
      { upsert: true, runValidators: true },
    );
    res.status(201).json({ plan });
  }),
);
app.get(
  "/api/roadmaps/:id",
  auth,
  wrap(async (req, res) => {
    const r = await Roadmap.findOne({
      userId: req.userId,
      "plan.id": req.params.id,
    }).lean();
    if (!r) throw fail(404, "Roadmap not found.");
    res.json({ plan: r.plan });
  }),
);
app.patch(
  "/api/roadmaps/:id/modules/:moduleId",
  auth,
  wrap(async (req, res) => {
    const r = await Roadmap.findOne({
      userId: req.userId,
      "plan.id": req.params.id,
    });
    if (!r) throw fail(404, "Roadmap not found.");
    let plan;
    try {
      plan = changeStatus(
        r.plan.toObject(),
        req.params.moduleId,
        req.body.status,
      );
    } catch (e) {
      throw fail(400, e.message);
    }
    r.plan = plan;
    await r.save();
    res.json({ plan });
  }),
);
app.get(
  "/api/bookmarks",
  auth,
  wrap(async (req, res) =>
    res.json({
      bookmarks: (await Bookmark.find({ userId: req.userId }).lean()).map(
        (x) => x.resourceId,
      ),
    }),
  ),
);
app.post(
  "/api/bookmarks",
  auth,
  wrap(async (req, res) => {
    const { id } = req.body;
    if (!validResource(id)) throw fail(400, "Unknown resource.");
    const deleted = await Bookmark.findOneAndDelete({
      userId: req.userId,
      resourceId: id,
    });
    if (!deleted)
      await Bookmark.updateOne(
        { userId: req.userId, resourceId: id },
        { $setOnInsert: { userId: req.userId, resourceId: id } },
        { upsert: true },
      );
    res.json({
      bookmarks: (await Bookmark.find({ userId: req.userId }).lean()).map(
        (x) => x.resourceId,
      ),
    });
  }),
);
app.put(
  "/api/projects/:id",
  auth,
  wrap(async (req, res) => {
    let update;
    try {
      update = projectUpdate(req.body, findProject(req.params.id));
    } catch (error) {
      throw fail(400, error.message);
    }
    const record = await Project.findOneAndUpdate(
      { userId: req.userId, projectId: req.params.id },
      { $set: update },
      { upsert: true, runValidators: true, new: true },
    ).lean();
    res.json({ ok: true, project: projectRecord(record) });
  }),
);
app.post(
  "/api/assessments/self-check",
  auth,
  wrap(async (req, res) => {
    const { id, score } = req.body;
    if (
      !validResource(id) ||
      !Number.isInteger(score) ||
      score < 0 ||
      score > 3
    )
      throw fail(400, "Invalid self-check.");
    await Check.updateOne(
      { userId: req.userId, moduleId: id },
      { $set: { score } },
      { upsert: true, runValidators: true },
    );
    res.json({ score, type: "self-reported reflection" });
  }),
);
app.post(
  "/api/assessments/practice",
  auth,
  wrap(async (req, res) => {
    const { id, answer } = req.body;
    const q = Object.hasOwn(quizzes, id) && quizzes[id];
    if (
      !q ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= q.options.length
    )
      throw fail(400, "Invalid practice answer.");
    const correct = answer === q.answer;
    await Practice.updateOne(
      { userId: req.userId, moduleId: id },
      { $set: { correct } },
      { upsert: true, runValidators: true },
    );
    res.json({ correct, explanation: q.explanation });
  }),
);
app.get(
  "/api/progress",
  auth,
  wrap(async (req, res) => {
    const r = await Roadmap.findOne({ userId: req.userId }).lean();
    res.json(progressOf(r?.plan));
  }),
);
app.use("/api", learningRouter());
app.use("/api", feedbackRouter());
app.use((_, res) => res.status(404).json({ error: "Endpoint not found." }));
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return res.status(409).json({ error: "This record already exists." });
  if (err.name === "ValidationError" || err.name === "CastError")
    return res.status(400).json({ error: "Invalid request data." });
  const status = err.status || 500;
  if (status >= 500) console.error(err.message);
  res
    .status(status)
    .json({
      error: status >= 500 ? "Server error. Please try again." : err.message,
    });
});
try {
  await mongoose.connect(MONGO, { serverSelectionTimeoutMS: 15000 });
  console.log("MongoDB connected.");
} catch (error) {
  console.error(
    "MongoDB connection failed. Check MONGODB_URI, database user, and Atlas network access.",
  );
  process.exit(1);
}
await Promise.all([
  User.init(),
  Roadmap.init(),
  Bookmark.init(),
  Project.init(),
  Check.init(),
  Practice.init(),
]);
const port = Number(process.env.PORT || 4000);
app.listen(port, "0.0.0.0", () =>
  console.log("Skillvaya API listening on " + port),
);
