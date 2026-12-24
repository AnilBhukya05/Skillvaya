
const topics = [];

function add(title, explanation, code, task, question, correct, wrong1, wrong2) {
  const options = [wrong1, wrong2];
  const answer = topics.length % 3;

  options.splice(answer, 0, correct);

  topics.push({
    title,
    explanation,
    code,
    task,
    quiz: {
      prompt: question,
      options,
      answer,
      explanation: `Correct answer: ${correct}. ${explanation}`,
    },
  });
}

// ================= FRONTEND DEVELOPMENT =================

// 1
add(
  "How the Web Works",
  "A browser sends an HTTP request to a server. The server returns a response containing resources such as HTML, CSS, JavaScript or JSON. HTTPS encrypts the connection.",
  `GET /api/careers HTTP/1.1
Host: localhost:4000`,
  "Open DevTools Network, reload Skillvaya and inspect the request method and response status.",
  "Which browser tool displays HTTP requests?",
  "Network panel",
  "Elements panel",
  "CSS editor"
);

// 2
add(
  "URLs and HTTP Status Codes",
  "A URL identifies a resource. It can contain a protocol, hostname, port, path and query parameters. HTTP status codes describe the result of a request.",
  `const url = new URL("https://example.org/careers?level=beginner");
console.log(url.pathname);
console.log(url.searchParams.get("level"));`,
  "Change the query parameter and inspect its value.",
  "Which status code commonly represents a missing resource?",
  "404",
  "200",
  "201"
);

// 3
add(
  "HTML, CSS and JavaScript",
  "HTML defines structure, CSS controls presentation and JavaScript adds behavior.",
  `<button id="learn">Start learning</button>

<script>
  document.querySelector("#learn")
    .addEventListener("click", () => {
      alert("Learning started");
    });
</script>`,
  "Create a button that updates text when clicked.",
  "Which language adds interactive behavior?",
  "JavaScript",
  "HTML",
  "CSS"
);

// 4
add(
  "Browser Developer Tools",
  "Use Elements to inspect HTML and CSS, Console to investigate JavaScript errors, and Network to inspect requests.",
  `const heading = document.querySelector("h1");
console.log(heading?.textContent);`,
  "Inspect a heading and change its styling using DevTools.",
  "Where can you inspect JavaScript errors?",
  "Console",
  "Bookmarks",
  "Browser history"
);

// 5
add(
  "Semantic HTML and Forms",
  "Semantic elements communicate meaning. Labels, headings, buttons and forms improve accessibility and usability.",
  `<form>
  <label for="email">Email</label>
  <input id="email" type="email" required />
  <button type="submit">Submit</button>
</form>`,
  "Create an accessible registration form.",
  "What associates a label with an input?",
  "Matching for and id attributes",
  "A background color",
  "A placeholder alone"
);

// 6
add(
  "CSS Box Model and Styling",
  "The box model consists of content, padding, border and margin. The cascade determines which CSS declarations apply.",
  `* {
  box-sizing: border-box;
}

.card {
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 12px;
}`,
  "Design a responsive profile card and inspect its spacing.",
  "Which property creates space inside a border?",
  "Padding",
  "Margin",
  "Opacity"
);

// 7
add(
  "Flexbox, Grid and Responsive Design",
  "Flexbox helps create one-dimensional layouts, while Grid manages rows and columns together. Responsive layouts adapt to viewport size.",
  `.cards {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}`,
  "Build six career cards and test them on mobile and desktop.",
  "Which layout system supports two-dimensional layouts?",
  "CSS Grid",
  "Text alignment",
  "Opacity"
);

// 8
add(
  "Tailwind CSS",
  "Tailwind uses utility classes for styling, spacing, responsive layouts and interactive states.",
  `<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
  <article className="rounded-xl bg-white p-6 shadow-sm">
    Frontend Development
  </article>
</div>`,
  "Recreate your career cards using Tailwind CSS.",
  "What does md:grid-cols-2 represent?",
  "Two columns from the medium breakpoint",
  "Two columns only on small screens",
  "Two separate HTML documents"
);

// 9
add(
  "Transitions and Animations",
  "Transitions connect visual states. Prefer subtle movement, meaningful feedback and support for reduced-motion preferences.",
  `<button className="transition-transform duration-300
  hover:-translate-y-1 motion-reduce:transform-none
  motion-reduce:transition-none">
  Explore
</button>`,
  "Add a subtle hover transition without disrupting keyboard navigation.",
  "Which animations should be reduced when reduced motion is preferred?",
  "Unnecessary decorative movement",
  "All essential content",
  "All keyboard controls"
);

// 10
add(
  "JavaScript Variables and Conditions",
  "Use const for bindings that are not reassigned and let when a binding must change. Conditions allow a program to make decisions.",
  `const total = 8;
let completed = 2;

if (completed <= total) {
  console.log(completed / total * 100);
}`,
  "Write a function to calculate learning progress.",
  "Which declaration allows reassignment?",
  "let",
  "const",
  "import"
);

// 11
add(
  "Arrays, Objects and Functions",
  "Arrays store ordered values. Objects store named properties. Functions organize reusable behavior.",
  `const skills = [
  { name: "HTML", done: true },
  { name: "React", done: false }
];

const remaining = skills.filter(skill => !skill.done);
console.log(remaining);`,
  "Create a searchable skill list using filter and map.",
  "Which method selects matching array elements?",
  "filter",
  "push",
  "splice"
);

// 12
add(
  "DOM Events",
  "The DOM represents the document as a tree. Event listeners respond to user actions. Use textContent to display untrusted text safely.",
  `const button = document.querySelector("button");

button.addEventListener("click", () => {
  document.querySelector("h1").textContent = "Welcome";
});`,
  "Build a task list with add and delete actions.",
  "Which property safely displays plain user-provided text?",
  "textContent",
  "eval",
  "innerHTML"
);

// 13
add(
  "Promises and Async/Await",
  "Promises represent asynchronous results. Await pauses the surrounding async function while the operation completes. Handle HTTP and network failures explicitly.",
  `async function loadCareers() {
  const response = await fetch("/api/careers");

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return response.json();
}`,
  "Fetch Skillvaya careers and handle a failed request.",
  "What should you check after calling fetch?",
  "response.ok",
  "The page color",
  "The browser title"
);

// 14
add(
  "Modules and Local Storage",
  "JavaScript modules organize code using import and export. Local storage can retain non-sensitive preferences across browser sessions.",
  `localStorage.setItem("theme", "light");

const theme = localStorage.getItem("theme");
console.log(theme);`,
  "Save and restore a selected theme.",
  "What must not be stored as a browser preference?",
  "A private server signing secret",
  "A theme name",
  "A preferred layout"
);

// 15
add(
  "Git Fundamentals",
  "Git tracks changes through commits. Review staged changes before committing and write meaningful commit messages.",
  `git status
git add .
git diff --staged
git commit -m "Build learning page"`,
  "Create two separate commits for two features.",
  "Which command displays staged changes?",
  "git diff --staged",
  "git branch",
  "git remote -v"
);

// 16
add(
  "Git Branches and Collaboration",
  "Branches isolate work. Merging combines changes, while conflicts require careful review and resolution.",
  `git switch -c feature/learning
git add .
git commit -m "Add lessons"`,
  "Create a feature branch and merge it after testing.",
  "How should you resolve conflicts?",
  "Review, resolve and test the changes",
  "Delete every conflicting file",
  "Ignore conflict markers"
);

// 17
add(
  "GitHub and Safe Repositories",
  "Keep private credentials and generated dependencies out of version control. Publish environment-variable templates containing placeholders.",
  `node_modules/
dist/
.env
.env.*
!.env.example`,
  "Create or review your project's .gitignore file.",
  "Which environment file is safe to commit?",
  ".env.example with placeholders",
  ".env containing secrets",
  "A password backup"
);

// 18
add(
  "React Components and Props",
  "Components are reusable UI building blocks. Props pass data into components.",
  `function CareerCard({ career }) {
  return (
    <article>
      <h2>{career.name}</h2>
      <p>{career.description}</p>
    </article>
  );
}`,
  "Create and render a reusable CareerCard component.",
  "What should identify a React list item?",
  "A stable record ID",
  "A random value on every render",
  "A changing array index"
);

// 19
add(
  "React State",
  "State represents changing UI data. State updates trigger rendering. Derive filtered results from existing state.",
  `const [query, setQuery] = useState("");

const filtered = careers.filter(c =>
  c.name.toLowerCase().includes(query.toLowerCase())
);`,
  "Build a live search field for career paths.",
  "How should you manage a filtered list derived from existing state?",
  "Derive it from the current values",
  "Store unnecessary duplicate state",
  "Mutate all original records"
);

// 20
add(
  "React Effects and Cleanup",
  "Effects synchronize components with systems outside React. Cleanup helps prevent obsolete requests and subscriptions.",
  `useEffect(() => {
  const controller = new AbortController();

  fetch("/api/careers", {
    signal: controller.signal
  })
    .then(r => {
      if (!r.ok) throw Error("Request failed");
      return r.json();
    })
    .then(setCareers)
    .catch(err => {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    });

  return () => controller.abort();
}, []);`,
  "Fetch API data and clean up when leaving the page.",
  "What should happen to an obsolete fetch request?",
  "Cancel or ignore it",
  "Always update state with its result",
  "Remove error handling"
);

// 21
add(
  "React Router",
  "Client-side routing maps URLs to components. Frontend route protection improves user experience, but backend authorization must protect private data.",
  `<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/careers" element={<Careers />} />
</Routes>`,
  "Create two pages and navigate between them.",
  "What actually protects private user records?",
  "Backend authorization",
  "Hiding a navigation link",
  "Changing the CSS"
);

// 22
add(
  "React Performance",
  "Measure slow interactions before optimizing. Code splitting can defer loading routes or components until needed.",
  `const Roadmap = lazy(() => import("./Roadmap.jsx"));

<Suspense fallback={<p>Loading...</p>}>
  <Roadmap />
</Suspense>`,
  "Measure a slow page and identify unnecessary rendering.",
  "What should you do before optimizing?",
  "Measure performance",
  "Memoize everything",
  "Remove loading feedback"
);

// 23
add(
  "REST API Fundamentals",
  "REST-style APIs expose resources through endpoints. GET retrieves, POST creates, PATCH updates and DELETE removes resources.",
  `async function getCareers() {
  const r = await fetch("/api/careers");

  if (!r.ok) {
    throw Error("Request failed");
  }

  return r.json();
}`,
  "Open the real Skillvaya careers endpoint and inspect its JSON.",
  "Which method retrieves resources?",
  "GET",
  "DELETE",
  "PATCH"
);

// 24
add(
  "Real API Integration",
  "Public APIs provide real data. Read the documented response structure, handle missing values and respect service limits.",
  `const response = await fetch(
  "/api/learning-lab/books?subject=javascript"
);

if (!response.ok) throw Error("Search failed");

const data = await response.json();
console.log(data.results);`,
  "Search for JavaScript books and inspect the returned JSON.",
  "How should missing author information be displayed?",
  "Use an appropriate fallback",
  "Invent an author",
  "Crash the application"
);

// 25
add(
  "Loading, Empty and Error States",
  "API interfaces should separately represent loading, success, empty results and failures.",
  `try {
  setLoading(true);
  setError("");

  const response = await fetch(url);

  if (!response.ok) throw Error("Request failed");

  setItems(await response.json());
} catch (error) {
  setError(error.message);
} finally {
  setLoading(false);
}`,
  "Test a successful request, empty result and failed request.",
  "What should a successful empty result display?",
  "A useful no-results message",
  "An endless loading indicator",
  "A fake result"
);

// 26
add(
  "Authentication and Environment Variables",
  "Authentication identifies a user. Authorization controls access. Private API keys and signing secrets belong on the server.",
  `const response = await fetch("/api/me", {
  headers: {
    Authorization: "Bearer " + sessionStorage.getItem("sv-token")
  }
});`,
  "Inspect an authenticated request without exposing the token.",
  "Where should a private JWT signing secret be configured?",
  "Backend environment variables",
  "Frontend VITE variables",
  "HTML attributes"
);

// 27
add(
  "Web Accessibility",
  "Accessible websites support keyboard navigation, meaningful labels, visible focus indicators and assistive technologies.",
  `<label htmlFor="hours">Study hours</label>
<input id="hours" type="number" min="2" max="40" />`,
  "Navigate your complete website using only a keyboard.",
  "Which activity helps test keyboard accessibility?",
  "Tab and keyboard activation testing",
  "Changing fonts",
  "Mouse-only testing"
);

// 28
add(
  "Frontend Testing",
  "Tests verify expected behavior and edge cases. Pure JavaScript functions are especially easy to test independently.",
  `const percent = (done, total) =>
  total ? Math.round(done / total * 100) : 0;

console.assert(percent(0, 0) === 0);
console.assert(percent(2, 4) === 50);`,
  "Test a progress function with empty and completed roadmaps.",
  "Which case helps detect division-by-zero problems?",
  "Zero total modules",
  "Two completed modules",
  "Four completed modules"
);

// 29
add(
  "Performance and Accessibility Audits",
  "Device testing, browser audits and manual checks help identify layout, contrast and loading issues.",
  `<img
  src="/images/learning-journey.png"
  alt="Person learning at a desk"
  loading="lazy"
/>`,
  "Run a browser audit and fix one identified issue.",
  "What should you do after identifying a contrast problem?",
  "Fix it and verify the affected text",
  "Ignore the result",
  "Remove the audit"
);

// 30
add(
  "Production Builds",
  "A production build bundles application code into deployable assets. Development servers are not production deployments.",
  `npm ci
npm run build
npm run preview`,
  "Build the frontend and verify the production preview.",
  "Which command creates the deployable build?",
  "npm run build",
  "git status",
  "npm run dev"
);

// 31
add(
  "Release Quality",
  "Before releasing, check mobile layouts, error handling, environment configuration, accessibility and reproducible installation.",
  `Release checklist:
- Run tests
- Verify API URL
- Test keyboard navigation
- Review environment variables
- Document known limitations`,
  "Create a release checklist for Skillvaya.",
  "Where should the private database URI be configured?",
  "Backend environment",
  "Frontend bundle",
  "Public README"
);

// 32
add(
  "Frontend Capstone Project",
  "Build a complete product that solves a real problem. Include API integration, responsive interfaces, accessible controls and useful failure states.",
  `Project: Career Resource Finder

Features:
- Search and filtering
- Real API data
- Loading and error states
- Responsive design
- Persistent bookmarks`,
  "Build, test and document a complete career-resource finder.",
  "What best demonstrates portfolio project quality?",
  "Working features, tests and documentation",
  "Animations alone",
  "A long untested feature list"
);

// ================= BACKEND DEVELOPMENT =================

// 33
add(
  "JavaScript for Servers",
  "Node.js executes JavaScript outside the browser. Separate business logic from database and network operations.",
  `export function remaining(total, done) {
  if (!Number.isFinite(total) ||
      !Number.isFinite(done) ||
      done < 0 ||
      done > total) {
    throw Error("Invalid input");
  }

  return total - done;
}`,
  "Write and test a server-side progress calculation.",
  "Why separate pure functions from database operations?",
  "They can be tested independently",
  "It makes validation unnecessary",
  "It automatically protects credentials"
);

// 34
add(
  "Asynchronous Backend Programming",
  "Server applications perform asynchronous I/O. Independent operations can run concurrently, while dependent operations must follow their required order.",
  `const [profile, roadmap] = await Promise.all([
  getProfile(userId),
  getRoadmap(userId)
]);`,
  "Handle one rejected operation in an asynchronous workflow.",
  "When is Promise.all appropriate?",
  "When operations are independent",
  "When every operation depends on the previous result",
  "When errors should be ignored"
);

// 35
add(
  "HTTP API Design",
  "Use consistent resource names, request formats, response shapes and meaningful HTTP statuses.",
  `GET /api/tasks/42

Response: 200 OK
{
  "id": "42",
  "title": "Study HTTP",
  "done": false
}`,
  "Design API endpoints for creating and completing tasks.",
  "Which status commonly represents a created resource?",
  "201",
  "404",
  "500"
);

// 36
add(
  "API Testing",
  "API clients help inspect response statuses, headers and bodies independently of a frontend.",
  `curl http://localhost:4000/api/health
curl http://localhost:4000/api/careers`,
  "Inspect successful and invalid endpoints.",
  "What should an API test verify?",
  "Status, headers and body",
  "Only the page color",
  "Only the collection name"
);

// 37
add(
  "Express Routes and Middleware",
  "Express maps HTTP methods and URLs to handlers. Middleware performs shared operations such as parsing and authentication.",
  `import express from "express";

const app = express();
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(4000);`,
  "Create a separate practice API with GET and POST routes.",
  "What handles a matched Express endpoint?",
  "A route handler",
  "A CSS selector",
  "A React component"
);

// 38
add(
  "Input Validation",
  "Validate incoming data before processing or saving it. Return useful errors without disclosing private server internals.",
  `if (typeof req.body.title !== "string" ||
    !req.body.title.trim()) {
  return res.status(400).json({
    error: "Invalid title"
  });
}`,
  "Test valid, empty and incorrectly typed inputs.",
  "When should invalid input be rejected?",
  "Before database persistence",
  "After deleting the database",
  "Only during frontend rendering"
);

// 39
add(
  "MongoDB Documents and Schemas",
  "MongoDB stores documents in collections. Model data according to application access patterns and validate document fields.",
  `const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  done: {
    type: Boolean,
    default: false
  }
});`,
  "Design a task schema in a separate practice database.",
  "What should guide document structure?",
  "How the application reads and writes data",
  "Alphabetical field order",
  "The website color"
);

// 40
add(
  "CRUD and Ownership",
  "CRUD means create, read, update and delete. Operations on private records must check the authenticated user's ownership.",
  `const task = await Task.findOneAndUpdate(
  {
    _id: req.params.id,
    ownerId: req.userId
  },
  {
    $set: { done: true }
  },
  {
    new: true,
    runValidators: true
  }
);`,
  "Verify that one test user cannot modify another user's task.",
  "What should a private record update check?",
  "The authenticated owner's identity",
  "Only the supplied record ID",
  "A CSS class"
);

// 41
add(
  "Password Handling",
  "Passwords should be stored as appropriate password hashes. Login verifies the submitted password against its stored hash.",
  `const hash = await bcrypt.hash(password, 12);

const valid = await bcrypt.compare(
  candidatePassword,
  hash
);`,
  "Confirm that test authentication responses exclude password hashes.",
  "How should passwords be stored?",
  "As appropriate password hashes",
  "As plaintext",
  "As reversible base64"
);

// 42
add(
  "Authorization",
  "Authentication identifies the caller. Authorization verifies that the caller is permitted to access or modify a resource.",
  `const roadmap = await Roadmap.findOne({
  userId: req.userId,
  "plan.id": req.params.id
});

if (!roadmap) {
  return res.status(404).json({
    error: "Roadmap not found"
  });
}`,
  "Test access boundaries using two independent accounts.",
  "What does authorization determine?",
  "Whether the caller may perform an operation",
  "The application's theme",
  "Whether a button is animated"
);

// 43
add(
  "Backend Automated Testing",
  "Unit tests verify individual functions. Integration tests verify interactions between APIs and other application components.",
  `import test from "node:test";
import assert from "node:assert/strict";

test("progress calculation", () => {
  assert.equal(2 / 4 * 100, 50);
});`,
  "Write a test for invalid learning progress input.",
  "Where should database-writing tests run?",
  "An isolated test database",
  "The live production database",
  "An unrelated user's database"
);

// 44
add(
  "API Debugging",
  "Reproduce failed requests and examine their status, validated inputs and safe server diagnostics before applying fixes.",
  `Debugging checklist:
1. Reproduce the request
2. Inspect HTTP status
3. Check input validation
4. Review safe logs
5. Verify the fix`,
  "Investigate an invalid API endpoint and document the cause.",
  "What is a useful first debugging step?",
  "Reproduce the request and inspect the result",
  "Delete all data",
  "Disable authentication"
);

// 45
add(
  "Backend Environment Configuration",
  "Keep credentials outside source code. Environment variables configure the server for development or deployment.",
  `PORT=4000
MONGODB_URI=<private connection string>
JWT_SECRET=<private signing secret>
CLIENT_ORIGIN=http://localhost:5173`,
  "Review environment configuration without publishing secret values.",
  "What should a health endpoint expose?",
  "Safe availability information",
  "Database credentials",
  "All user records"
);

// 46
add(
  "Backend Capstone Project",
  "Build a complete API with validated inputs, persistent data, authorization, appropriate error handling, tests and documentation.",
  `Project: Learning Progress API

Features:
- Authentication
- Create learning plans
- Update module progress
- User ownership validation
- API tests`,
  "Build and document a small learning progress API.",
  "What makes a backend project credible?",
  "Working endpoints, validation and tests",
  "Returning success for every error",
  "Publishing without testing"
);

// ================= ROADMAP MAPPING =================

const curriculum = {
  "frontend:web": [1, 2, 3, 4],
  "frontend:html-css": [5, 6, 7, 8, 9],
  "frontend:javascript": [10, 11, 12, 13, 14],
  "frontend:git": [15, 16, 17],
  "frontend:react": [18, 19, 20, 21, 22],
  "frontend:apis": [23, 24, 25, 26],
  "frontend:accessibility": [27, 28, 29],
  "frontend:deploy": [30, 31, 32],

  "backend:programming": [33, 34],
  "backend:http": [35, 36],
  "backend:node": [37, 38],
  "backend:database": [39, 40],
  "backend:auth": [41, 42],
  "backend:testing": [43, 44],
  "backend:release": [45, 46],

  "fullstack:web": [1, 2, 3, 5, 7, 8, 10, 11, 13],
  "fullstack:react": [18, 19, 20, 21, 22, 25],
  "fullstack:api": [35, 36, 37, 38, 23, 24],
  "fullstack:database": [39, 40, 41, 42],
  "fullstack:release": [17, 27, 29, 43, 44, 30, 31, 45, 46],
};

export const lessons = Object.fromEntries(
  Object.entries(curriculum).map(([key, ids]) => [
    key,
    ids.map(id => ({
      ...topics[id - 1],
      id: `topic-${id}`,
      lab:
        id === 24
          ? "open-library"
          : id === 23
            ? "skillvaya-careers"
            : null,
    })),
  ])
);
