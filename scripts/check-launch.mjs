import { pathToFileURL } from "node:url";
import { launchIssues } from "../lib/commerce/launch.mjs";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const issues = launchIssues(process.env);
  for (const issue of issues) console.log("- " + issue);
  console.log(issues.length ? "Live configuration is incomplete." : "Required live settings passed local format checks.");
  console.log("No services were contacted. Verify migrations, schedules, sign-in, fulfilment and payment callbacks in staging.");
  process.exitCode = issues.length ? 1 : 0;
}
