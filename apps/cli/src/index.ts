import { NodeRuntime } from "@effect/platform-node";
import arg from "arg";
import { generateHTML, getTreeFromURL } from "@workspace/common";
import { Effect, Schema, Option } from "effect";
import pkg from "../package.json" with { type: "json" };

function isValidURL(url: string) {
  if (Option.isNone(Schema.decodeOption(Schema.URL)(url))) return false;
  return /^(https?:\/\/)?(www\.)?arc\.net\/?/.test(url);
}

function help() {
  console.log(`
Usage arcaway-cli <sharable-url> [options]

Options:
  --help     Show this help message
  --json     Output the result in JSON format
  --version  Show the version of the CLI
`);
}

const main = Effect.gen(function* () {
  const args = arg({
    "--help": Boolean,
    "--json": Boolean,
    "--version": Boolean,
  });

  const url = args._[0];

  if (args["--version"]) {
    console.log(pkg.version);
    process.exit(0);
  }

  if (!url || args["--help"]) {
    help();
    process.exit(0);
  }

  if (!isValidURL(url)) {
    console.error("Please provide a valid URL");
    help();
    process.exit(1);
  }

  if (args["--json"]) {
    const { nodes, space } = yield* getTreeFromURL(url);
    console.log(JSON.stringify({ nodes, space }));
    process.exit(0);
  }

  const html = yield* generateHTML(url);
  console.log(html);
});

NodeRuntime.runMain(main);
