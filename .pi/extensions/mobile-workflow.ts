import type { ExtensionAPI, ExtensionCommandContext, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REPORT_MD = ".ai/reports/latest-validation.md";
const REPORT_JSON = ".ai/reports/latest-validation.json";

const WORKFLOWS = {
  validate: {
    command: "npm run validate:report",
    description: "Run local validation and generate AI-readable reports.",
  },
  validateAll: {
    command: "npm run validate:report -- --all",
    description: "Run local validation, Expo config, Android build, and generate reports.",
  },
  e2eNativeHappy: {
    command: "npm run e2e:native:happy",
    description: "Run the direct ACTION_PROCESS_TEXT native popup happy-path smoke test.",
  },
  e2eNativeEmpty: {
    command: "npm run e2e:native:empty",
    description: "Run the direct ACTION_PROCESS_TEXT native popup empty-text smoke test.",
  },
  e2eNativeLong: {
    command: "npm run e2e:native:long",
    description: "Run the direct ACTION_PROCESS_TEXT native popup long-text smoke test.",
  },
  e2eNativePolish: {
    command: "npm run e2e:native:polish",
    description: "Run the direct ACTION_PROCESS_TEXT native popup polish smoke test.",
  },
  e2eNativeExtraLong: {
    command: "npm run e2e:native:extra-long",
    description: "Run the direct ACTION_PROCESS_TEXT native popup extra-long action reachability smoke test.",
  },
  uiSnapshot: {
    command: "npm run ui:snapshot",
    description: "Capture Android UI screenshot, hierarchy, focus, and logs.",
  },
  releaseReadiness: {
    command:
      "npm run validate:report -- --all --known-gap 'Release readiness still requires manual source-app selected-text, clipboard/share payload, and AI handoff checks.'",
    description: "Run automated release-readiness checks and record manual gaps.",
  },
} as const;

type WorkflowKey = keyof typeof WORKFLOWS;

type CommandResult = {
  command: string;
  exitCode: number | null;
  output: string;
};

function runShellCommand(command: string, cwd: string, signal?: AbortSignal): Promise<CommandResult> {
  return new Promise((resolve) => {
    const child = spawn("bash", ["-lc", command], {
      cwd,
      env: process.env,
      signal,
    });

    let output = "";

    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });

    child.stderr.on("data", (chunk: Buffer) => {
      output += chunk.toString();
    });

    child.on("error", (error) => {
      output += `\n${error.message}\n`;
      resolve({ command, exitCode: 1, output });
    });

    child.on("close", (exitCode) => {
      resolve({ command, exitCode, output });
    });
  });
}

function readTextIfExists(cwd: string, relativePath: string): string | null {
  const path = join(cwd, relativePath);
  if (!existsSync(path)) return null;
  return readFileSync(path, "utf8");
}

function summarizeReport(cwd: string): string {
  const report = readTextIfExists(cwd, REPORT_JSON);
  if (!report) {
    return `No validation JSON report found at ${REPORT_JSON}.`;
  }

  try {
    const parsed = JSON.parse(report) as {
      result?: string;
      generatedAt?: string;
      summary?: { passed?: number; failed?: number; skipped?: number };
      manualAndroidTesting?: string;
      knownGaps?: string[];
      artifacts?: { e2e?: string; uiSnapshot?: string };
    };

    const gaps = parsed.knownGaps?.length ? parsed.knownGaps.map((gap) => `- ${gap}`).join("\n") : "- None recorded.";

    return [
      `Report: ${REPORT_JSON}`,
      `Generated: ${parsed.generatedAt ?? "unknown"}`,
      `Result: ${parsed.result ?? "unknown"}`,
      `Passed/failed/skipped: ${parsed.summary?.passed ?? 0}/${parsed.summary?.failed ?? 0}/${parsed.summary?.skipped ?? 0}`,
      `E2E artifacts: ${parsed.artifacts?.e2e ?? ".ai/e2e/latest"}`,
      `UI snapshot: ${parsed.artifacts?.uiSnapshot ?? ".ai/ui/latest"}`,
      "Manual Android testing status:",
      parsed.manualAndroidTesting ?? "Not recorded.",
      "Known gaps:",
      gaps,
    ].join("\n");
  } catch (error) {
    return `Could not parse ${REPORT_JSON}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

async function runWorkflow(
  key: WorkflowKey,
  ctx: Pick<ExtensionContext, "cwd" | "signal">,
  onOutput?: (text: string) => void,
): Promise<{ result: CommandResult; summary: string }> {
  const workflow = WORKFLOWS[key];
  const result = await runShellCommand(workflow.command, ctx.cwd, ctx.signal);
  onOutput?.(result.output);
  return {
    result,
    summary: summarizeReport(ctx.cwd),
  };
}

function writeCommandSummary(ctx: ExtensionCommandContext, title: string, body: string): void {
  const text = `# ${title}\n\n${body}`;
  if (ctx.hasUI) {
    ctx.ui.setEditorText(text);
    ctx.ui.notify(`${title} summary inserted into editor.`, "info");
  }
}

function commandBody(result: CommandResult, summary: string): string {
  const status = result.exitCode === 0 ? "passed" : "failed";
  return [
    `Command: \`${result.command}\``,
    `Status: **${status}** (${result.exitCode ?? "unknown"})`,
    "",
    "## Validation report summary",
    "",
    summary,
    "",
    "## Notes",
    "",
    "- This command does not claim real source-app manual Android testing unless that status is explicitly recorded.",
    "- Selected text and generated prompt data remain local; these workflow commands do not send app content to third-party services.",
  ].join("\n");
}

async function handleWorkflowCommand(key: WorkflowKey, title: string, ctx: ExtensionCommandContext): Promise<void> {
  if (ctx.hasUI) ctx.ui.notify(`Running ${title}...`, "info");
  const { result, summary } = await runWorkflow(key, ctx);
  writeCommandSummary(ctx, title, commandBody(result, summary));

  if (result.exitCode !== 0) {
    throw new Error(`${title} failed with exit code ${result.exitCode ?? "unknown"}.`);
  }
}

function parseNativeScenario(args: string): WorkflowKey {
  const scenario = args.trim() || "happy";
  if (scenario === "happy") return "e2eNativeHappy";
  if (scenario === "empty") return "e2eNativeEmpty";
  if (scenario === "long") return "e2eNativeLong";
  if (scenario === "polish") return "e2eNativePolish";
  if (scenario === "extra-long") return "e2eNativeExtraLong";
  throw new Error(`Unsupported /mobile-e2e-native scenario '${scenario}'. Supported: happy, empty, long, polish, extra-long.`);
}

export default function (pi: ExtensionAPI) {
  pi.registerCommand("mobile-validate", {
    description: "Run mobile validation and generate AI-readable reports. Pass --all for Android build/config too.",
    handler: async (args, ctx) => {
      await handleWorkflowCommand(args.includes("--all") ? "validateAll" : "validate", "Mobile validation", ctx);
    },
  });

  pi.registerCommand("mobile-e2e-native", {
    description: "Run a native Android ACTION_PROCESS_TEXT Maestro smoke scenario. Default: happy. Supports empty, long, polish, extra-long.",
    handler: async (args, ctx) => {
      await handleWorkflowCommand(parseNativeScenario(args), "Native popup E2E", ctx);
    },
  });

  pi.registerCommand("mobile-ui-snapshot", {
    description: "Capture Android UI snapshot artifacts under .ai/ui/latest.",
    handler: async (_args, ctx) => {
      await handleWorkflowCommand("uiSnapshot", "Mobile UI snapshot", ctx);
    },
  });

  pi.registerCommand("mobile-release-readiness", {
    description: "Run automated release-readiness checks and record remaining manual Android gaps.",
    handler: async (_args, ctx) => {
      await handleWorkflowCommand("releaseReadiness", "Mobile release readiness", ctx);
    },
  });

  pi.registerCommand("mobile-task-status", {
    description: "Summarize git/task validation status from the latest validation report.",
    handler: async (_args, ctx) => {
      const reportSummary = summarizeReport(ctx.cwd);
      const gitStatus = await runShellCommand("git status --short --branch", ctx.cwd, ctx.signal);
      const taskFiles = await runShellCommand("find tasks -maxdepth 1 -type f | sort | tail -10", ctx.cwd, ctx.signal);
      writeCommandSummary(
        ctx,
        "Mobile task status",
        [
          "## Git status",
          "",
          "```text",
          gitStatus.output.trim() || "(clean)",
          "```",
          "",
          "## Recent task cards",
          "",
          "```text",
          taskFiles.output.trim() || "No task files found.",
          "```",
          "",
          "## Latest validation report",
          "",
          reportSummary,
        ].join("\n"),
      );
    },
  });

  pi.registerTool({
    name: "mobile_workflow",
    label: "Mobile Workflow",
    description: "Run Prompt Actions mobile workflow commands and summarize local artifacts.",
    promptSnippet: "Run project-local validation, native E2E happy smoke, UI snapshot, release-readiness, or task-status workflows.",
    promptGuidelines: [
      "Use mobile_workflow only for this Prompt Actions repo's local validation and artifact commands.",
      "mobile_workflow never proves real source-app manual Android testing unless that status is explicitly recorded by the user.",
    ],
    parameters: Type.Object({
      action: Type.Union([
        Type.Literal("validate"),
        Type.Literal("validate-all"),
        Type.Literal("native-e2e-happy"),
        Type.Literal("native-e2e-empty"),
        Type.Literal("native-e2e-long"),
        Type.Literal("native-e2e-polish"),
        Type.Literal("native-e2e-extra-long"),
        Type.Literal("ui-snapshot"),
        Type.Literal("release-readiness"),
        Type.Literal("task-status"),
      ]),
    }),
    async execute(_toolCallId, params, signal, onUpdate, ctx) {
      const action = params.action as string;
      onUpdate?.({ content: [{ type: "text", text: `Running mobile workflow: ${action}` }] });

      if (action === "task-status") {
        const gitStatus = await runShellCommand("git status --short --branch", ctx.cwd, signal);
        const summary = summarizeReport(ctx.cwd);
        return {
          content: [{ type: "text", text: `# Mobile task status\n\n\`\`\`text\n${gitStatus.output.trim() || "(clean)"}\n\`\`\`\n\n${summary}` }],
          details: { action, report: REPORT_JSON },
        };
      }

      const workflowKey: WorkflowKey =
        action === "validate" ? "validate" :
        action === "validate-all" ? "validateAll" :
        action === "native-e2e-happy" ? "e2eNativeHappy" :
        action === "native-e2e-empty" ? "e2eNativeEmpty" :
        action === "native-e2e-long" ? "e2eNativeLong" :
        action === "native-e2e-polish" ? "e2eNativePolish" :
        action === "native-e2e-extra-long" ? "e2eNativeExtraLong" :
        action === "ui-snapshot" ? "uiSnapshot" :
        "releaseReadiness";

      const { result, summary } = await runWorkflow(workflowKey, { cwd: ctx.cwd, signal });
      const text = commandBody(result, summary);
      return {
        content: [{ type: "text", text }],
        details: {
          action,
          command: result.command,
          exitCode: result.exitCode,
          report: REPORT_JSON,
          markdownReport: REPORT_MD,
        },
        isError: result.exitCode !== 0,
      };
    },
  });
}
