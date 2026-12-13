import type { InterviewQuestion } from "../types";
import { cInterview } from "./c";
import { cppInterview } from "./cpp";
import { htmlInterview } from "./html";
import { javascriptInterview } from "./javascript";
import { pythonInterview } from "./python";
import { shellInterview } from "./shell";
import { sqlInterview } from "./sql";

const all: Record<string, InterviewQuestion[]> = {
  python: pythonInterview,
  javascript: javascriptInterview,
  c: cInterview,
  cpp: cppInterview,
  sql: sqlInterview,
  shell: shellInterview,
  html: htmlInterview,
};

export const interviewFor = (course: string) => all[course] ?? [];
export const interviewId = (course: string, id: string) => `interview/${course}/${id}`;
