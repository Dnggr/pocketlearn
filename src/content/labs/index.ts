import type { Lab } from "../types";
import { cLabs } from "./c";
import { cppLabs } from "./cpp";
import { htmlLabs } from "./html";
import { javascriptLabs } from "./javascript";
import { pythonLabs } from "./python";
import { shellLabs } from "./shell";
import { sqlLabs } from "./sql";

export const labs: Lab[] = [...pythonLabs, ...javascriptLabs, ...cLabs, ...cppLabs, ...sqlLabs, ...shellLabs, ...htmlLabs];

export const getLab = (id: string) => labs.find((l) => l.id === id);
export const labsFor = (course: string) => labs.filter((l) => l.course === course);
