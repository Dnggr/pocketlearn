import type { InterviewQuestion } from "../types";
import { cInterview } from "./c";
import { cppInterview } from "./cpp";
import { htmlInterview } from "./html";
import { javascriptInterview } from "./javascript";
import { pythonInterview } from "./python";
import { shellInterview } from "./shell";
import { sqlInterview } from "./sql";
import { thinkingInterview } from "./thinking";
import { python2Interview } from "./python2";
import { javascript2Interview } from "./javascript2";
import { c2Interview } from "./c2";
import { cpp2Interview } from "./cpp2";
import { sql2Interview } from "./sql2";
import { shell2Interview } from "./shell2";
import { html2Interview } from "./html2";
import { gitInterview } from "./git";
import { algorithmsInterview } from "./algorithms";
import { webApisInterview } from "./webapis";
import { safeCodeInterview } from "./safecode";
import { computersInterview } from "./computers";
import { dataPythonInterview } from "./data";

const all: Record<string, InterviewQuestion[]> = {
  python: pythonInterview,
  javascript: javascriptInterview,
  c: cInterview,
  cpp: cppInterview,
  sql: sqlInterview,
  shell: shellInterview,
  html: htmlInterview,
  "thinking": thinkingInterview,
  "python-2": python2Interview,
  algorithms: algorithmsInterview,
  "javascript-2": javascript2Interview,
  "c-2": c2Interview,
  "cpp-2": cpp2Interview,
  "sql-2": sql2Interview,
  "shell-2": shell2Interview,
  git: gitInterview,
  "html-2": html2Interview,
  "web-apis": webApisInterview,
  "safe-code": safeCodeInterview,
  "data-python": dataPythonInterview,
  computers: computersInterview,
};

export const interviewFor = (course: string) => all[course] ?? [];
export { interviewId } from "../ids";
