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
const planIssueSchema = z.object({ id: z.string(), title: z.string(), branch: z.string() });
const skippedIssueSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(["dependency-blocked", "sandbox-validation-blocked", "human-device-validation-needed"]),
  reason: z.string(),
});

const planSchema = z.object({
  issues: z.array(planIssueSchema),
  skipped: z.array(skippedIssueSchema).default([]),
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

const ensureGithubLabel = (name: string, color: string, description: string) => {
  const labelsJson = execFileSync(
    "gh",
    ["label", "list", "--search", name, "--json", "name", "--limit", "100"],
    { encoding: "utf8" },
  );
  const labels = JSON.parse(labelsJson) as Array<{ name: string }>;
  const labelExists = labels.some((label) => label.name === name);

  if (labelExists) {
    execFileSync("gh", ["label", "edit", name, "--color", color, "--description", description], {
      stdio: "ignore",
    });
    return;
  }

  execFileSync("gh", ["label", "create", name, "--color", color, "--description", description], {
    stdio: "ignore",
  });
};

ensureGithubLabel(
  "ready-for-test",
  "fbca04",
  "Implementation is merged or ready, but human/native/device validation is still required",
);

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Maximum number of plan→execute→merge cycles before stopping.
// Raise this if your backlog is large; lower it for a quick smoke-test run.
const MAX_ITERATIONS = 10;
const PI_MODEL = "openai-codex/gpt-5.5";
const AGENT_RESULT_TAG = "task-result";
const AGENT_RESULT_END_SIGNAL = `</${AGENT_RESULT_TAG}>`;
// Structured task-result parsing should be one-shot. Sandcastle's built-in
// Output.object helper requires maxIterations === 1; sandbox.run() does not
// expose that helper, so keep the same one-shot contract and parse the tag below.
const IMPLEMENTER_MAX_ITERATIONS = 1;

const agentResultSchema = z.object({
  status: z.enum(["complete", "ready-for-test", "blocked"]),
  summary: z.string(),
  reason: z.string().optional(),
});

type AgentResult = z.infer<typeof agentResultSchema>;

const parseAgentResult = (stdout: string): AgentResult | undefined => {
  const matches = [...stdout.matchAll(/<task-result>\s*([\s\S]*?)\s*<\/task-result>/g)];
  const rawJson = matches.at(-1)?.[1];
  if (!rawJson) return undefined;

  try {
    return agentResultSchema.parse(JSON.parse(rawJson));
  } catch {
    return undefined;
  }
};

const logsDir = path.join(sandcastleDir, "logs");

const safeLogName = (name: string) => name.replace(/[^a-zA-Z0-9._-]+/g, "-");

const formatToolArgs = (args: unknown) => {
  if (typeof args === "string") return args;
  if (args && typeof args === "object" && "command" in args && typeof args.command === "string") {
    return args.command;
  }
  if (args && typeof args === "object" && "path" in args && typeof args.path === "string") {
    return args.path;
  }
  return args === undefined ? "" : JSON.stringify(args);
};

const extractToolText = (content: Array<{ type?: string; text?: unknown }> | undefined) =>
  content
    ?.filter((item) => item.type === "text" && typeof item.text === "string")
    .map((item) => item.text as string)
    .join("\n") ?? "";

const truncateToolOutput = (output: string, maxChars = 12000) =>
  output.length > maxChars
    ? `${output.slice(0, maxChars)}\n[output truncated: ${output.length - maxChars} chars omitted]`
    : output;

type GithubIssueSummary = {
  number: number;
  title: string;
  body?: string | null;
  labels?: Array<{ name?: string | null }>;
};

const issueContextCache = new Map<string, string>();

const extractParentIssueNumber = (body: string) => {
  const parentMatch = body.match(/Parent(?:\s+PRD)?[^#\n]*#(\d+)/i);
  return parentMatch?.[1];
};

const compactParentPrdBody = (body: string, maxChars = 10000) => {
  let compactBody = body.replace(
    /\n## User Stories\n[\s\S]*?(?=\n## Implementation Decisions\n|\n## |$)/,
    "\n## User Stories\n[omitted from Sandcastle task context; use the child issue acceptance criteria as the active scope]\n",
  );

  if (compactBody.length > maxChars) {
    compactBody = `${compactBody.slice(0, maxChars)}\n[parent PRD body truncated by Sandcastle: ${compactBody.length - maxChars} chars omitted]`;
  }

  return compactBody;
};

const fetchGithubIssueSummary = (issueId: string): GithubIssueSummary =>
  JSON.parse(
    execFileSync("gh", [
      "issue",
      "view",
      issueId,
      "--json",
      "number,title,body,labels",
    ], { encoding: "utf8" }),
  ) as GithubIssueSummary;

const formatGithubIssueSummary = (issue: GithubIssueSummary, options?: { parentPrd?: boolean }) => {
  const labels = issue.labels?.map((label) => label.name).filter(Boolean).join(", ") || "none";
  const body = options?.parentPrd ? compactParentPrdBody(issue.body ?? "") : issue.body ?? "";

  return [
    `Issue #${issue.number}: ${issue.title}`,
    `Labels: ${labels}`,
    "",
    body,
  ].join("\n");
};

const buildTaskContext = (issueId: string) => {
  const cached = issueContextCache.get(issueId);
  if (cached) return cached;

  const issue = fetchGithubIssueSummary(issueId);
  const sections = ["# Current issue", formatGithubIssueSummary(issue)];
  const parentIssueNumber = extractParentIssueNumber(issue.body ?? "");

  if (parentIssueNumber) {
    const parent = fetchGithubIssueSummary(parentIssueNumber);
    sections.push("# Parent PRD", formatGithubIssueSummary(parent, { parentPrd: true }));
  }

  const context = sections.join("\n\n---\n\n");
  issueContextCache.set(issueId, context);
  return context;
};

const createPiAgent = (name: string) => {
  fs.mkdirSync(logsDir, { recursive: true });

  const safeName = safeLogName(name);
  const commandLogPath = path.join(logsDir, `${safeName}.command.log`);
  fs.writeFileSync(commandLogPath, "");

  const base = sandcastle.pi(PI_MODEL);

  return {
    ...base,
    buildPrintCommand: (...args: Parameters<typeof base.buildPrintCommand>) => {
      const printCommand = base.buildPrintCommand(...args);
      fs.appendFileSync(
        commandLogPath,
        [
          `started=${new Date().toISOString()}`,
          `command=${printCommand.command}`,
          `stdinChars=${printCommand.stdin?.length ?? 0}`,
          "",
        ].join("\n"),
      );
      return printCommand;
    },
    parseStreamLine: (line: string) => {
      const parsed = base.parseStreamLine(line);

      // Sandcastle's built-in Pi adapter is intentionally minimal: it ignores
      // thinking deltas and tool results, so log-to-file mode can feel much less
      // informative than the normal chat UI. Map those visible Pi JSON events to
      // Sandcastle text/tool events so the single .log shows reasoning, commands,
      // and command output.
      try {
        const event = JSON.parse(line) as {
          type?: string;
          assistantMessageEvent?: {
            type?: string;
            delta?: unknown;
            toolCall?: { name?: unknown; arguments?: unknown };
          };
          toolName?: unknown;
          result?: { content?: Array<{ type?: string; text?: unknown }> };
          isError?: boolean;
        };

        const assistantEvent = event.assistantMessageEvent;
        if (
          event.type === "message_update" &&
          assistantEvent?.type === "thinking_delta" &&
          typeof assistantEvent.delta === "string"
        ) {
          return [...parsed, { type: "text" as const, text: assistantEvent.delta }];
        }

        if (event.type === "message_update" && assistantEvent?.type === "toolcall_end") {
          const toolCall = assistantEvent.toolCall;
          if (toolCall && typeof toolCall.name === "string") {
            return [
              ...parsed,
              {
                type: "tool_call" as const,
                name: toolCall.name,
                args: formatToolArgs(toolCall.arguments),
              },
            ];
          }
        }

        if (event.type === "tool_execution_start") {
          // Avoid a duplicate tool line: toolcall_end above already printed the
          // command as soon as the model chose it.
          return parsed.filter((item) => item.type !== "tool_call");
        }

        if (event.type === "tool_execution_end") {
          const output = extractToolText(event.result?.content);
          if (!output) return parsed;
          const status = event.isError ? "errored" : "completed";
          return [
            ...parsed,
            {
              type: "text" as const,
              text: `\n[tool ${status}: ${String(event.toolName ?? "tool")}]\n${truncateToolOutput(output)}\n`,
            },
          ];
        }
      } catch {
        // Ignore malformed/non-JSON provider lines; base parser already handled them.
      }

      return parsed;
    },
  };
};

const createLogging = (name: string) => ({
  type: "file" as const,
  path: path.join(logsDir, `${safeLogName(name)}.log`),
});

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
const sandboxCommandGuardPath = "/home/agent/.sandcastle-command-guard.sh";
const sandboxCommandGuardBinDir = "/home/agent/.sandcastle-guard-bin";

const installCommandGuard = `cat > ${sandboxCommandGuardPath} <<'EOF'
# Sandcastle AFK-agent command guard. This file is sourced by bash via BASH_ENV.
# It blocks long native/device validation commands unless a Sandcastle-owned hook
# explicitly sets SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE=1.
if [ -z "\${SANCASTLE_COMMAND_GUARD_ORIGINAL_PATH:-}" ]; then
  export SANCASTLE_COMMAND_GUARD_ORIGINAL_PATH="$PATH"
fi
case ":$PATH:" in
  *:${sandboxCommandGuardBinDir}:*) ;;
  *) export PATH="${sandboxCommandGuardBinDir}:$PATH" ;;
esac

_sandcastle_blocked_command() {
  printf '%s\n' "Sandcastle command guard blocked: $1" >&2
  printf '%s\n' "Native/device validation is disabled for AFK agents in this sandbox. Document the required validation instead, or run Sandcastle with SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE=1 for an explicitly allowlisted task." >&2
  exit 126
}

_sandcastle_debug_guard() {
  [ "\${SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE:-}" = "1" ] && return 0
  local command_text command_name arg1 arg2
  command_text="$BASH_COMMAND"
  read -r command_name arg1 arg2 _ <<< "$command_text"
  while [[ "$command_name" == *=* ]]; do
    command_name="$arg1"
    arg1="$arg2"
    arg2=""
  done
  case "$command_name" in
    ./gradlew|gradlew|gradle|*/gradlew|*/gradle|adb|*/adb|maestro|*/maestro)
      _sandcastle_blocked_command "$command_text"
      ;;
    npm|*/npm)
      if [ "$arg1" = "run" ] && [[ "$arg2" == e2e* || "$arg2" == "validate:android" || "$arg2" == "validate:all" ]]; then
        _sandcastle_blocked_command "$command_text"
      fi
      ;;
    npx|*/npx)
      if [ "$arg1" = "expo" ] && [ "$arg2" = "prebuild" ]; then
        _sandcastle_blocked_command "$command_text"
      fi
      ;;
    expo|*/expo)
      if [ "$arg1" = "prebuild" ]; then
        _sandcastle_blocked_command "$command_text"
      fi
      ;;
  esac
}
trap _sandcastle_debug_guard DEBUG
EOF
mkdir -p ${sandboxCommandGuardBinDir}
for tool in adb maestro gradle gradlew npm npx expo; do
  cat > ${sandboxCommandGuardBinDir}/$tool <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
blocked() {
  printf '%s\n' "Sandcastle command guard blocked: $*" >&2
  printf '%s\n' "Native/device validation is disabled for AFK agents in this sandbox. Document the required validation instead." >&2
  exit 126
}
tool="$(basename "$0")"
if [ "\${SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE:-}" != "1" ]; then
  case "$tool" in
    adb|maestro|gradle|gradlew)
      blocked "$tool $*"
      ;;
    npm)
      if [ "\${1:-}" = "run" ] && { [[ "\${2:-}" == e2e* ]] || [ "\${2:-}" = "validate:android" ] || [ "\${2:-}" = "validate:all" ]; }; then
        blocked "$tool $*"
      fi
      ;;
    npx)
      if [ "\${1:-}" = "expo" ] && [ "\${2:-}" = "prebuild" ]; then
        blocked "$tool $*"
      fi
      ;;
    expo)
      if [ "\${1:-}" = "prebuild" ]; then
        blocked "$tool $*"
      fi
      ;;
  esac
fi
export PATH="\${SANCASTLE_COMMAND_GUARD_ORIGINAL_PATH:-$PATH}"
exec "$tool" "$@"
EOF
  chmod +x ${sandboxCommandGuardBinDir}/$tool
done`;

const copyPiAuthIntoWritableHome = [
  installCommandGuard,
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
      BASH_ENV: sandboxCommandGuardPath,
      ...(githubToken ? { GH_TOKEN: githubToken } : {}),
      ...(adbServerSocket ? { ADB_SERVER_SOCKET: adbServerSocket } : {}),
    },
  });

const androidToolchainPreflight = [
  "java -version",
  "javac -version",
  "env SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE=1 adb version",
  "test -d \"$ANDROID_SDK_ROOT/ndk/27.1.12297006\"",
  "env SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE=1 maestro --version || true",
  // Device availability is intentionally not required: deterministic JVM/Robolectric
  // tests should run in Sandcastle, while emulator/device E2E depends on a host/CI device.
  "env SANCASTLE_COMMAND_GUARD_ALLOW_NATIVE=1 adb devices || true",
].join(" && ");

const plannerHooks = {
  sandbox: {
    onSandboxReady: [{ command: copyPiAuthIntoWritableHome }],
  },
};

// Hooks run inside implementation/review/merge sandboxes before the agent starts each iteration.
// npm install ensures the sandbox always has fresh dependencies.
const workHooks = {
  sandbox: {
    onSandboxReady: [
      { command: copyPiAuthIntoWritableHome },
      { command: androidToolchainPreflight },
      { command: "npm install" },
    ],
  },
};

// Do not copy host node_modules into each worktree. This repo's dependency tree is
// large enough that recursive `cp node_modules` can exhaust macOS file handles
// (`spawn cp ENFILE`), and workHooks already runs npm install inside the sandbox.
const copyToWorktree: string[] = [];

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
    hooks: plannerHooks,
    sandbox: createDockerSandboxProvider(),
    name: "planner",
    // One iteration is enough: the planner just needs to read and reason,
    // not write code. (Structured output requires maxIterations: 1.)
    maxIterations: 1,
    // Use an explicit provider/model so Docker does not resolve bare model names differently.
    agent: createPiAgent("master-planner"),
    logging: createLogging("master-planner"),
    promptFile: "./.sandcastle/plan-prompt.md",
    // Extract and validate the <plan> JSON into a typed object. Throws
    // StructuredOutputError if the tag is missing, the JSON is malformed, or
    // validation fails — which aborts the loop.
    output: sandcastle.Output.object({ tag: "plan", schema: planSchema }),
  });

  const issues = plan.output.issues;
  const skippedIssues = plan.output.skipped;

  if (skippedIssues.length > 0) {
    console.log("Planner skipped blocked/non-implementable issue(s):");
    for (const issue of skippedIssues) {
      console.log(`  ${issue.id}: ${issue.title} [${issue.status}] ${issue.reason}`);
    }
  }

  if (issues.length === 0) {
    // No implementation-ready work — either everything is dependency-blocked or
    // waiting on sandbox/human/device validation outside the AFK implementer.
    console.log("No implementation-ready issues to work on. Exiting.");
    break;
  }

  console.log(
    `Planning complete. ${issues.length} implementation-ready issue(s) to work in parallel:`,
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
        hooks: workHooks,
        copyToWorktree,
      });

      try {
        // Run the implementer
        const implement = await sandbox.run({
          name: "implementer",
          maxIterations: IMPLEMENTER_MAX_ITERATIONS,
          completionSignal: AGENT_RESULT_END_SIGNAL,
          agent: createPiAgent(`${issue.branch}-implementer`),
          logging: createLogging(`${issue.branch}-implementer`),
          promptFile: "./.sandcastle/implement-prompt.md",
          promptArgs: {
            TASK_ID: issue.id,
            ISSUE_TITLE: issue.title,
            BRANCH: issue.branch,
            TASK_CONTEXT: buildTaskContext(issue.id),
          },
        });

        const implementResult = parseAgentResult(implement.stdout);
        const implementationComplete =
          implementResult?.status === "complete" || implementResult?.status === "ready-for-test";
        const implementationBlocked = implementResult?.status === "blocked";
        const implementationUnpromised = !implementResult;

        if (implementationBlocked || implementationUnpromised) {
          return {
            ...implement,
            implementationComplete: false,
            implementationBlocked: true,
            implementationUnpromised,
          };
        }

        // Only review branches where the implementer explicitly completed the issue.
        if (implementationComplete && implement.commits.length > 0) {
          const review = await sandbox.run({
            name: "reviewer",
            maxIterations: 1,
            completionSignal: AGENT_RESULT_END_SIGNAL,
            agent: createPiAgent(`${issue.branch}-reviewer`),
            logging: createLogging(`${issue.branch}-reviewer`),
            promptFile: "./.sandcastle/review-prompt.md",
            promptArgs: {
              BRANCH: issue.branch,
            },
          });

          const reviewResult = parseAgentResult(review.stdout);

          // Merge commits from both runs so the merge phase sees all of them.
          // Each sandbox.run() only returns commits from its own run.
          return {
            ...review,
            commits: [...implement.commits, ...review.commits],
            implementationComplete:
              reviewResult?.status === "complete" || reviewResult?.status === "ready-for-test",
            implementationBlocked: reviewResult?.status === "blocked" || !reviewResult,
            implementationUnpromised: !reviewResult,
          };
        }

        return {
          ...implement,
          implementationComplete,
          implementationBlocked: false,
          implementationUnpromised: false,
        };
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
        entry.outcome.value.implementationComplete &&
        entry.outcome.value.commits.length > 0,
    )
    .map((entry) => entry.issue);

  const completedBranches = completedIssues.map((i) => i.branch);

  const blockedOrUnpromisedIssues = settled
    .map((outcome, i) => ({ outcome, issue: issues[i]! }))
    .filter(
      (entry) =>
        entry.outcome.status === "rejected" ||
        entry.outcome.value.implementationBlocked ||
        entry.outcome.value.implementationUnpromised,
    )
    .map((entry) => entry.issue);

  console.log(
    `\nExecution complete. ${completedBranches.length} branch(es) with commits:`,
  );
  for (const branch of completedBranches) {
    console.log(`  ${branch}`);
  }

  if (completedBranches.length === 0) {
    // Do not keep re-planning the same blocked or unpromised issue forever.
    if (blockedOrUnpromisedIssues.length > 0) {
      console.log("No completed branches to merge; stopping after blocked or unpromised agent run:");
      for (const issue of blockedOrUnpromisedIssues) {
        console.log(`  ${issue.id}: ${issue.title} → ${issue.branch}`);
      }
      break;
    }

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
    hooks: workHooks,
    sandbox: createDockerSandboxProvider(),
    name: "merger",
    maxIterations: 1,
    agent: createPiAgent("master-merger"),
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
