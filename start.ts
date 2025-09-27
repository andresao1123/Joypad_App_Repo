import { spawn } from "child_process";
import chalk from "chalk";
import { inherits } from "util";

function runProcess(
  command: string,
  args: string[],
  cwd: string | undefined,
  prefix: string,
  color: chalk.Chalk,
  stdio: "pipe" | "inherit" = "pipe"
) {
  const proc = spawn(command, args, {
    cwd,
    stdio,
    shell: true,
  });

  if (stdio === "pipe" && proc.stdout && proc.stderr) {
    proc.stdout.on("data", (data) => {
      process.stdout.write(color(`[${prefix}] `) + data.toString());
    });

    proc.stderr.on("data", (data) => {
      process.stderr.write(color(`[${prefix}] `) + data.toString());
    });
  }

  return proc;
}

const expo = runProcess(
  "npx",
  ["expo", "start", "--localhost"],
  "./joypad_app",
  "APP",
  chalk.cyan,
  "inherit"
);

const api = runProcess(
  "npx",
  ["ts-node-dev", "--respawn", "--transpile-only", "src/index.ts"],
  "./joypad_api",
  "API",
  chalk.magenta
);

expo.on("close", (code) => {
  console.log(chalk.cyan(`Expo exited with code ${code}`));
  api.kill();
});

api.on("close", (code) => {
  console.log(chalk.magenta(`API exited with code ${code}`));
  expo.kill();
});
