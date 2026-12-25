// Prints every course as JSON. Used by check-content.py.
import { courses } from "../src/content";
process.stdout.write(JSON.stringify(courses));
