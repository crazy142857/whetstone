// Data engineering: scheduling and running pipelines. Dependencies, retries,
// alerts, timeouts and secrets. Made-up company and jobs.

const GAME = {
  slug: "orchestrate",
  name: "Night Shift",
  pillar: "engineering",
  blurb:
    "The 6 am report ran before the 5:30 load finished. A job retried a bad file 40 times. Alerts go to someone who left in March. Run the night shift so the morning numbers are right.",
  intro:
    "Pipelines run while everyone sleeps, so how they're scheduled matters as much as what they do. Jobs that start on a clock instead of when their inputs are ready, retries that hammer a broken source, alerts that go nowhere: each round is a night-shift problem. Pick the fix that makes tomorrow night go right.",
  how: [
    "Each round: something about how the nightly jobs are run.",
    "Pick the fix that holds every night, not just tonight.",
    "100 points for the best call. The reveal says why the others fall short.",
  ],
  question: "What's the best fix?",
  lessons: {
    "run-when-ready": {
      title: "Run on readiness, not the clock",
      summary:
        "Scheduling the report at 6:00 because the load \"usually finishes by 5:30\" works until the day it doesn't. Then the report runs on half-loaded data and looks fine.",
      defend: "Make each job depend on the jobs (or files) it needs, so it starts only when they've succeeded.",
    },
    "smart-retries": {
      title: "Retry the temporary, stop on the permanent",
      summary:
        "Network blips and busy servers clear up, so retrying them helps. A malformed file or wrong password won't, and retrying forever only floods logs and sources.",
      defend: "Retry a few times with growing waits for temporary errors; fail fast and alert on errors that won't fix themselves.",
    },
    "alerts-reach": {
      title: "Alerts must reach someone who can act",
      summary:
        "An alert to a shared inbox nobody reads, or to someone who has left, is the same as no alert. Too many alerts are as bad: people stop reading them.",
      defend: "Send each job's alerts to a named owner (and a backup), keep them few and actionable, and review the list when people move.",
    },
    timeouts: {
      title: "Every job needs a time limit",
      summary:
        "A job waiting on a hung connection never fails; it just sits there, holding everything after it. By morning, nothing has run and nothing has alerted.",
      defend: "Set a timeout on each job slightly above its normal run time, so a hang becomes a failure that alerts.",
    },
    "no-secrets-in-code": {
      title: "Keep secrets out of code",
      summary:
        "Passwords and keys pasted into scripts end up in version control, logs and laptops, and changing one means editing code in many places.",
      defend: "Store credentials in a secrets manager or environment settings, and have jobs read them at run time.",
    },
    "one-thing-per-job": {
      title: "Small steps you can rerun",
      summary:
        "One giant script that extracts, cleans, loads and emails can only be rerun from the start, and a failure anywhere loses all of it.",
      defend: "Split pipelines into steps that each do one thing and can be rerun on their own, linked by dependencies.",
    },
  },
  scenarios: [
    {
      id: "report-before-load",
      source: "Morning complaint",
      situation: "The sales load is scheduled at 4:00 and usually takes 90 minutes. The 6:00 report emailed half of yesterday's sales because the load ran slow and finished at 6:40.",
      options: [
        { t: "Move the report to 7:00" },
        { t: "Make the report depend on the load succeeding, instead of a fixed time", right: true },
        { t: "Start the load at 3:00" },
      ],
      why: "Any fixed gap fails on the slow night. A dependency starts the report when the load succeeds, so it's on time on normal nights and correct on slow ones (and doesn't run at all if the load fails).",
      lesson: "run-when-ready",
    },
    {
      id: "partner-file",
      source: "Partner feed",
      situation: "A partner drops a file on an SFTP server \"around 2 am\". The pipeline reads it at 2:30. Some nights the file arrives at 3:10, and yesterday's file gets loaded again.",
      options: [
        { t: "Wait for today's file to appear (checking its date), then load it; alert if it isn't there by 5:00", right: true },
        { t: "Move the pipeline to 4:00" },
        { t: "Ask the partner to be on time" },
      ],
      why: "Waiting for today's file (a sensor) loads it whenever it arrives, and checking the date stops yesterday's file being loaded twice. A deadline alert covers the night it never comes.",
      lesson: "run-when-ready",
    },
    {
      id: "retry-bad-file",
      source: "Logs",
      situation: "A file with a broken header made the load fail. The job retried every minute until morning: 300 failures, all the same error.",
      options: [
        { t: "Raise the retry limit so it eventually succeeds" },
        { t: "Turn off retries for all jobs" },
        { t: "Retry only temporary errors (timeouts, connection drops); fail and alert at once on a bad file", right: true },
      ],
      why: "A broken file won't fix itself, so every retry was wasted and the alert came hours late. Retrying makes sense for temporary errors, a few times with growing waits. Turning retries off everywhere loses that.",
      lesson: "smart-retries",
    },
    {
      id: "api-busy",
      source: "Logs",
      situation: "The CRM's API sometimes answers \"too busy, try later\" at 1 am. The job fails on the first such answer and the morning data is missing.",
      options: [
        { t: "Retry a few times with growing waits (1, 2, 4, 8 minutes) before failing", right: true },
        { t: "Move the job to the afternoon" },
        { t: "Call the API in a tight loop until it answers" },
      ],
      why: "\"Try later\" is a temporary error, exactly what retries with backoff are for. A tight loop adds to the overload. Running in the afternoon puts load on the CRM while people use it.",
      lesson: "smart-retries",
    },
    {
      id: "alert-leaver",
      source: "Incident review",
      situation: "The inventory job failed for four nights. Its failure alerts went to the engineer who built it, who left the company in March.",
      options: [
        { t: "Change the alert to go to the new engineer" },
        { t: "Send alerts to a team channel and a named owner with a backup, and review owners when people move", right: true },
        { t: "Send alerts to everyone in IT" },
      ],
      why: "Changing one email fixes this job until the next person moves. Alerts need an owner who can act, a backup, and a regular review. Sending to everyone means nobody feels it's theirs.",
      lesson: "alerts-reach",
    },
    {
      id: "alert-flood",
      source: "Team chat",
      situation: "The data channel gets about 200 warnings a night, mostly harmless. Last week a real failure was buried among them for two days.",
      options: [
        { t: "Remove warnings that never need action; keep alerts for failures and real anomalies only", right: true },
        { t: "Ask people to read the channel more carefully" },
        { t: "Add a second channel for the important ones, and keep both" },
      ],
      why: "When most alerts need nothing, people stop reading them. Each alert should mean \"someone must act\". Fixing or silencing the noise makes a real failure stand out.",
      lesson: "alerts-reach",
    },
    {
      id: "hung-job",
      source: "Morning",
      situation: "A database connection hung at 1:15 am. The job didn't fail; it waited all night. Nothing after it ran, and no alert went out.",
      options: [
        { t: "Restart the job by hand when this happens" },
        { t: "Add more memory to the server" },
        { t: "Give the job a time limit (it normally takes 20 minutes), so a hang fails and alerts", right: true },
      ],
      why: "Without a timeout, a hang isn't a failure, so the alerting never fires. A limit a bit above normal (say 45 minutes) turns the hang into a failure at 2 am, which alerts and can be retried.",
      lesson: "timeouts",
    },
    {
      id: "password-in-script",
      source: "Code review",
      situation: "The warehouse password is written in eleven pipeline scripts in the team's Git repository. It needs changing because a contractor has left.",
      options: [
        { t: "Edit all eleven scripts with the new password" },
        { t: "Move it to a secrets manager that the scripts read at run time, then change it there", right: true },
        { t: "Keep the old password: the repo is private" },
      ],
      why: "The password is in the repository's history, so every past clone has it. Storing it in a secrets manager means one place to change it, nothing in code, and the old one rotated. Editing eleven files just puts the new password in history too.",
      lesson: "no-secrets-in-code",
    },
    {
      id: "monolith",
      source: "Nightly job",
      situation: "One 2,000-line script extracts five sources, cleans them, loads the warehouse and emails reports. When the last source fails, the whole script reruns from the start, taking three hours.",
      options: [
        { t: "Split it into steps per source and stage, linked by dependencies, each rerunnable on its own", right: true },
        { t: "Run it on a faster server" },
        { t: "Add try/except around everything so it never fails" },
      ],
      why: "With separate steps, a failure in one source reruns that step only, and the others' work is kept. Catching every error just hides failures.",
      lesson: "one-thing-per-job",
    },
    {
      id: "two-loads-collide",
      source: "Incident",
      situation: "Someone started a manual rerun of the sales load while the scheduled run was still going. Both wrote to the same table, and rows were mixed up.",
      options: [
        { t: "Tell people not to run jobs by hand" },
        { t: "Run it at a different time" },
        { t: "Allow only one run of the job at a time, and make the load replace its day's partition", right: true },
      ],
      why: "A rule people must remember will be forgotten at 2 am. Limiting the job to one active run stops the collision, and replacing the day's partition means whichever run finishes leaves correct data.",
      lesson: "one-thing-per-job",
    },
    {
      id: "token-expiry",
      source: "Recurring failure",
      situation: "Every 90 days the marketing API token expires and the feed fails until someone notices and pastes a new token into the script.",
      options: [
        { t: "Set a calendar reminder" },
        { t: "Store the token in a secrets manager, rotate it automatically, and alert two weeks before expiry", right: true },
        { t: "Ask the vendor for a token that never expires" },
      ],
      why: "Expiring credentials are a security feature. Keeping the token outside the code, rotating it automatically and warning before expiry removes the quarterly outage without weakening security.",
      lesson: "no-secrets-in-code",
    },
  ],
};

export default GAME;
