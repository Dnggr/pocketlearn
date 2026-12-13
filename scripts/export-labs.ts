// Prints every lab, solution included, as JSON. Used by check-labs.py.
import { labs } from "../src/content/labs";
process.stdout.write(JSON.stringify(labs));
