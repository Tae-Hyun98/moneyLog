import { mock } from "node:test";

// getToday() runs on the Next.js server, outside the browser clock.
mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-28T12:00:00+09:00") });
