// Records what happened during a test session, to compare "form only" with "assistant".
// Everything stays in the browser until the tester downloads the file.

export interface SessionLog {
  mode: "assistant" | "plain";
  startedAt: string;
  submittedAt?: string;
  durationSeconds?: number;
  messagesSent: number;
  voiceUsed: boolean;
  aiProposalsKept: number; // confirmed exactly as the AI proposed
  aiProposalsCorrected: number; // AI proposed something, the person changed it
  uncertainFlagsShown: number;
  bulkConfirmed: number; // answers confirmed through "Review the green answers"
  startedManually: boolean; // chose "Fill in the form myself" before writing to the assistant
  confidence?: number; // 1-7, asked after submitting
  values: Record<string, string>;
}

export function newLog(mode: SessionLog["mode"]): SessionLog {
  return {
    mode,
    startedAt: new Date().toISOString(),
    messagesSent: 0,
    voiceUsed: false,
    aiProposalsKept: 0,
    aiProposalsCorrected: 0,
    uncertainFlagsShown: 0,
    bulkConfirmed: 0,
    startedManually: false,
    values: {},
  };
}

export function downloadLog(log: SessionLog) {
  const blob = new Blob([JSON.stringify(log, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `clear-form-${log.mode}-${log.startedAt.replace(/[:.]/g, "-")}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
