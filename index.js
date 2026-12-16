// Makes 0-2 commits per day (chosen at random), each dated at a random time around midday.
//
//   node index.js                                 today only (what GitHub Actions runs)
//   node index.js --from 2026-09-28 --to 2026-12-14   every day in the range, inclusive
//   add --no-push to commit without pushing
//
// Dates are in local time; set TZ to change the timezone.

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const DATA_PATH = "./data.json";
const MIN_PER_DAY = 0;
const MAX_PER_DAY = 2;

const args = process.argv.slice(2);
const option = (name) => {
    const i = args.indexOf(name);
    return i === -1 ? undefined : args[i + 1];
};

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pad = (n) => String(n).padStart(2, "0");
const dayString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Parse YYYY-MM-DD as a local calendar day.
const parseDay = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
    if (!m) throw new Error(`Expected a date like 2026-09-28, got "${s}"`);
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

const git = (gitArgs, env = {}) =>
    execFileSync("git", gitArgs, { stdio: "inherit", env: { ...process.env, ...env } });

const commitOn = (day) => {
    // Times between 10:00 and 17:59, in order, so each day's commits stay sorted.
    const times = Array.from({ length: randomInt(MIN_PER_DAY, MAX_PER_DAY) }, () => randomInt(10 * 60, 18 * 60 - 1))
        .sort((a, b) => a - b);
    for (const minutes of times) {
        const date = `${dayString(day)} ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:${pad(randomInt(0, 59))}`;
        writeFileSync(DATA_PATH, JSON.stringify({ date }) + "\n");
        git(["add", DATA_PATH]);
        // Set both dates so the commit is attributed to `date` everywhere.
        git(["commit", "--quiet", "-m", date, "--date", date], { GIT_COMMITTER_DATE: date });
        console.log(`committed ${date}`);
    }
};

const today = new Date();
const from = option("--from") ? parseDay(option("--from")) : today;
const to = option("--to") ? parseDay(option("--to")) : from;
if (to < from) throw new Error("--to must not be before --from");

for (const day = new Date(from.getFullYear(), from.getMonth(), from.getDate()); day <= to; day.setDate(day.getDate() + 1)) {
    commitOn(day);
}

if (!args.includes("--no-push")) git(["push"]);
