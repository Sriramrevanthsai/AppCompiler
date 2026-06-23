import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { evaluateDataset } from "../src/compiler.js";
import { evaluationDataset } from "../src/datasets.js";

const report = evaluateDataset(evaluationDataset);

mkdirSync("reports", { recursive: true });
writeFileSync(join("reports", "evaluation-report.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(`Evaluation complete: ${report.successCount}/${report.total} succeeded`);
console.log(`Success rate: ${(report.successRate * 100).toFixed(1)}%`);
console.log(`Average repairs/request: ${report.averageRepairsPerRequest}`);
console.log(`Average latency: ${report.averageLatencyMs}ms`);
