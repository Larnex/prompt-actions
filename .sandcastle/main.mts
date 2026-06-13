/// <reference types="node" />

// Parallel Planner with Review — four-phase orchestration loop
//
// This template drives a multi-phase workflow:
//   Phase 1 (Plan):             An opus agent analyzes open issues, builds a
//                               dependency graph, and outputs a <plan> JSON
//                               listing unblocked issues with branch names.
//   Phase 2 (Execute + Review): For each issue, a sandbox is created via
//                               createSandbox(). The implementer runs first
//                               (100 iterations). If it produces commits, a
//                               reviewer runs in the same sandbox on the same
//                               branch (1 iteration). All issue pipelines run
//                               concurrently via Promise.allSettled().
//   Phase 3 (Merge):            A single agent merges all completed branches
//                               into the current branch.
//
// The outer loop repeats up to MAX_ITERATIONS times so that newly unblocked
// issues are picked up after each round of merges.
//
// Usage:
//   npx tsx .sandcastle/main.mts
// Or add to package.json:
//   "scripts": { "sandcastle": "npx tsx .sandcastle/main.mts" }

import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import * as sandcastle from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";
import { z } from "zod";

// The planner emits its plan as JSON inside <plan> tags; Output.object extracts
// and validates it against this schema. We use Zod here, but any Standard
// Schema validator works just as well — Valibot, ArkType, etc. See
// https://standardschema.dev.
const planSchema = z.object({
  issues: z.array(
    z.object({ id: z.string(), title: z.string(), branch: z.string() }),
  ),
});

const sandcastleDir = path.dirname(fileURLToPath(import.meta.url));

const loadDotEnv = (filePath: string) => {
  if (!fs.existsSync(filePath)) {
    return;
  }

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) {
      continue;
    }

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) {
      continue;
    }

    const value = rawValue.replace(/^(["'])(.*)\1$/, "$2");
    process.env[key] = value;
  }
};

const ensureGithubToken = () => {
  if (process.env.GH_TOKEN || process.env.GITHUB_TOKEN) {
    return;
  }

  try {
    const token = execFileSync("gh", ["auth", "token"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();

    if (token) {
      process.env.GH_TOKEN = token;
      return;
    }
  } catch {
    // Fall through to the actionable error below.
  }

  throw new Error(
    "Sandcastle needs GitHub auth before it can read/manage issues. Run `gh auth login`, or copy `.sandcastle/.env.example` to `.sandcastle/.env` and set `GH_TOKEN`.",
  );
};

loadDotEnv(path.join(sandcastleDir, ".env"));
ensureGithubToken();

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Maximum number of plan→execute→merge cycles before stopping.
// Raise this if your backlog is large; lower it for a quick smoke-test run.
const MAX_ITERATIONS = 10;
const PI_MODEL = "openai-codex/gpt-5.5";

const logsDir = path.join(sandcastleDir, "logs");

const safeLogName = (name: string) => name.replace(/[^a-zA-Z0-9._-]+/g, "-");

const createPiAgent = () => sandcastle.pi(PI_MODEL);

const createLogging = (name: string) => {
  fs.mkdirSync(logsDir, { recursive: true });

  const safeName = safeLogName(name);
  const eventLogPath = path.join(logsDir, `${safeName}.events.jsonl`);
  fs.writeFileSync(eventLogPath, "");

  return {
    type: "file" as const,
    path: path.join(logsDir, `${safeName}.log`),
    onAgentStreamEvent: (event: unknown) => {
      fs.appendFileSync(eventLogPath, `${JSON.stringify(event)}\n`);
    },
  };
};

// Pi subscription auth lives on the host under ~/.pi, but Docker sandboxes
// cannot see host-private files unless they are mounted explicitly. Mount the
// host directory read-only, then copy the agent config into the sandbox user's
// writable home so Pi can read auth.json and still write sessions where
// Sandcastle expects to capture/resume/fork them.
const hostPiDir = path.join(os.homedir(), ".pi");
const githubToken = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
const adbServerSocket = process.env.ADB_SERVER_SOCKET;
const hostPiMountInSandbox = "/mnt/host-pi";
const sandboxPiAgentDir = "/home/agent/.pi/agent";
const sandboxPiSessionsDir = `${sandboxPiAgentDir}/sessions`;

const copyPiAuthIntoWritableHome = [
  `mkdir -p ${sandboxPiAgentDir} ${sandboxPiSessionsDir}`,
  `if [ -d ${hostPiMountInSandbox}/agent ]; then for file in auth.json settings.json models.json mcp.json; do [ -f ${hostPiMountInSandbox}/agent/$file ] && cp -a ${hostPiMountInSandbox}/agent/$file ${sandboxPiAgentDir}/$file || true; done; fi`,
  `if [ -d ${hostPiMountInSandbox}/agent ]; then for dir in prompts skills extensions themes; do [ -e ${hostPiMountInSandbox}/agent/$dir ] && cp -a ${hostPiMountInSandbox}/agent/$dir ${sandboxPiAgentDir}/$dir || true; done; fi`,
  `mkdir -p ${sandboxPiSessionsDir}`,
].join(" && ");

const createDockerSandboxProvider = () =>
  docker({
    mounts: [
      {
        hostPath: hostPiDir,
        sandboxPath: hostPiMountInSandbox,
        readonly: true,
      },
    ],
    env: {
      PI_CODING_AGENT_DIR: sandboxPiAgentDir,
      PI_CODING_AGENT_SESSION_DIR: sandboxPiSessionsDir,
      ...(githubToken ? { GH_TOKEN: githubToken } : {}),
      ...(adbServerSocket ? { ADB_SERVER_SOCKET: adbServerSocket } : {}),
    },
  });

const androidToolchainPreflight = [
  "java -version",
  "javac -version",
  "adb version",
  "test -d \"$ANDROID_SDK_ROOT/ndk/27.1.12297006\"",
  "maestro --version || true",
  // Device availability is intentionally not required: deterministic JVM/Robolectric
  // tests should run in Sandcastle, while emulator/device E2E depends on a host/CI device.
  "adb devices || true",
].join(" && ");

// Hooks run inside the sandbox before the agent starts each iteration.
// npm install ensures the sandbox always has fresh dependencies.
const hooks = {
  sandbox: {
    onSandboxReady: [
      { command: copyPiAuthIntoWritableHome },
      { command: androidToolchainPreflight },
      { command: "npm install" },
    ],
  },
};

// Copy node_modules from the host into the worktree before each sandbox
// starts. Avoids a full npm install from scratch; the hook above handles
// platform-specific binaries and any packages added since the last copy.
const copyToWorktree = ["node_modules"];

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------

for (let iteration = 1; iteration <= MAX_ITERATIONS; iteration++) {
  console.log(`\n=== Iteration ${iteration}/${MAX_ITERATIONS} ===\n`);

  // -------------------------------------------------------------------------
  // Phase 1: Plan
  //
  // The planning agent (opus, for deeper reasoning) reads the open issue list,
  // builds a dependency graph, and selects the issues that can be worked in
  // parallel right now (i.e., no blocking dependencies on other open issues).
  //
  // It outputs a <plan> JSON block — Output.object parses and validates it.
  // -------------------------------------------------------------------------
  const plan = await sandcastle.run({
    hooks,
    sandbox: createDockerSandboxProvider(),
    name: "planner",
    // One iteration is enough: the planner just needs to read and reason,
    // not write code. (Structured output requires maxIterations: 1.)
    maxIterations: 1,
    // Use an explicit provider/model so Docker does not resolve bare model names differently.
    agent: createPiAgent(),
    logging: createLogging("master-planner"),
    promptFile: "./.sandcastle/plan-prompt.md",
    // Extract and validate the <plan> JSON into a typed object. Throws
    // StructuredOutputError if the tag is missing, the JSON is malformed, or
    // validation fails — which aborts the loop.
    output: sandcastle.Output.object({ tag: "plan", schema: planSchema }),
  });

  const issues = plan.output.issues;

  if (issues.length === 0) {
    // No unblocked work — either everything is done or everything is blocked.
    console.log("No unblocked issues to work on. Exiting.");
    break;
  }

  console.log(
    `Planning complete. ${issues.length} issue(s) to work in parallel:`,
  );
  for (const issue of issues) {
    console.log(`  ${issue.id}: ${issue.title} → ${issue.branch}`);
  }

  // -------------------------------------------------------------------------
  // Phase 2: Execute + Review
  //
  // For each issue, create a sandbox via createSandbox() so the implementer
  // and reviewer share the same sandbox instance per branch. The implementer
  // runs first; if it produces commits, the reviewer runs in the same sandbox.
  //
  // Promise.allSettled means one failing pipeline doesn't cancel the others.
  // -------------------------------------------------------------------------

  const settled = await Promise.allSettled(
    issues.map(async (issue) => {
      const sandbox = await sandcastle.createSandbox({
        branch: issue.branch,
        sandbox: createDockerSandboxProvider(),
        hooks,
        copyToWorktree,
      });

      try {
        // Run the implementer
        const implement = await sandbox.run({
          name: "implementer",
          maxIterations: 100,
          agent: createPiAgent(),
          logging: createLogging(`${issue.branch}-implementer`),
          promptFile: "./.sandcastle/implement-prompt.md",
          promptArgs: {
            TASK_ID: issue.id,
            ISSUE_TITLE: issue.title,
            BRANCH: issue.branch,
          },
        });

        // Only review if the implementer produced commits
        if (implement.commits.length > 0) {
          const review = await sandbox.run({
            name: "reviewer",
            maxIterations: 1,
            agent: createPiAgent(),
            logging: createLogging(`${issue.branch}-reviewer`),
            promptFile: "./.sandcastle/review-prompt.md",
            promptArgs: {
              BRANCH: issue.branch,
            },
          });

          // Merge commits from both runs so the merge phase sees all of them.
          // Each sandbox.run() only returns commits from its own run.
          return {
            ...review,
            commits: [...implement.commits, ...review.commits],
          };
        }

        return implement;
      } finally {
        await sandbox.close();
      }
    }),
  );

  // Log any agents that threw (network error, sandbox crash, etc.).
  for (const [i, outcome] of settled.entries()) {
    if (outcome.status === "rejected") {
      console.error(
        `  ✗ ${issues[i]!.id} (${issues[i]!.branch}) failed: ${outcome.reason}`,
      );
    }
  }

  // Only pass branches that actually produced commits to the merge phase.
  // An agent that ran successfully but made no commits has nothing to merge.
  const completedIssues = settled
    .map((outcome, i) => ({ outcome, issue: issues[i]! }))
    .filter(
      (entry) =>
        entry.outcome.status === "fulfilled" &&
        entry.outcome.value.commits.length > 0,
    )
    .map((entry) => entry.issue);

  const completedBranches = completedIssues.map((i) => i.branch);

  console.log(
    `\nExecution complete. ${completedBranches.length} branch(es) with commits:`,
  );
  for (const branch of completedBranches) {
    console.log(`  ${branch}`);
  }

  if (completedBranches.length === 0) {
    // All agents ran but none made commits — nothing to merge this cycle.
    console.log("No commits produced. Nothing to merge.");
    continue;
  }

  // -------------------------------------------------------------------------
  // Phase 3: Merge
  //
  // One agent merges all completed branches into the current branch,
  // resolving any conflicts and running tests to confirm everything works.
  //
  // The {{BRANCHES}} and {{ISSUES}} prompt arguments are lists that the agent
  // uses to know which branches to merge and which issues to close.
  // -------------------------------------------------------------------------
  await sandcastle.run({
    hooks,
    sandbox: createDockerSandboxProvider(),
    name: "merger",
    maxIterations: 1,
    agent: createPiAgent(),
    logging: createLogging("master-merger"),
    promptFile: "./.sandcastle/merge-prompt.md",
    promptArgs: {
      // A markdown list of branch names, one per line.
      BRANCHES: completedBranches.map((b) => `- ${b}`).join("\n"),
      // A markdown list of issue IDs and titles, one per line.
      ISSUES: completedIssues.map((i) => `- ${i.id}: ${i.title}`).join("\n"),
    },
  });

  console.log("\nBranches merged.");
}

console.log("\nAll done.");
