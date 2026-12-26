import { courses } from "..";
import type { Lab } from "../types";
import { cLabs } from "./c";
import { cppLabs } from "./cpp";
import { htmlLabs } from "./html";
import { javascriptLabs } from "./javascript";
import { pythonLabs } from "./python";
import { shellLabs } from "./shell";
import { sqlLabs } from "./sql";
import { thinkingLabs } from "./thinking";
import { python2Labs } from "./python2";
import { javascript2Labs } from "./javascript2";
import { c2Labs } from "./c2";
import { cpp2Labs } from "./cpp2";
import { sql2Labs } from "./sql2";
import { shell2Labs } from "./shell2";
import { html2Labs } from "./html2";
import { gitLabs } from "./git";
import { algorithmsLabs } from "./algorithms";
import { webApisLabs } from "./webapis";
import { safeCodeLabs } from "./safecode";
import { computersLabs } from "./computers";
import { dataPythonLabs } from "./data";

// In course order, and within a course in the order of the lessons that link them, so "Next lab"
// follows the course. Labs no lesson links (extra practice) come after, in file order.
const position = (lab: Lab) => {
  const lessons = courses.find((c) => c.slug === lab.course)?.lessons ?? [];
  const at = lessons.findIndex((l) => l.make.lab === lab.id);
  return at < 0 ? lessons.length : at;
};
export const labs: Lab[] = [pythonLabs, thinkingLabs, python2Labs, algorithmsLabs, javascriptLabs, javascript2Labs, cLabs, c2Labs, cppLabs, cpp2Labs, sqlLabs, sql2Labs, shellLabs, shell2Labs, gitLabs, htmlLabs, html2Labs, webApisLabs, safeCodeLabs, dataPythonLabs, computersLabs].flatMap((list) =>
  list.map((lab, i) => ({ lab, i })).sort((a, b) => position(a.lab) - position(b.lab) || a.i - b.i).map(({ lab }) => lab),
);

// A project is a lab no lesson links: a bigger program that combines the whole course.
export const isProject = (lab: Lab) => !courses.some((c) => c.lessons.some((l) => l.make.lab === lab.id));

export const getLab = (id: string) => labs.find((l) => l.id === id);
export const labsFor = (course: string) => labs.filter((l) => l.course === course);
