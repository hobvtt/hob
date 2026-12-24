// Docs: Commander, https://github.com/tj/commander.js
import { protocolVersion } from "@hobvtt/core";
import { Command } from "commander";

/** Builds the `hob` CLI. Every command is generated from, or calls, a typed operation or query. */
export function createProgram(): Command {
	const program = new Command("hob")
		.description("Hob Virtual Tabletop: run the server, and query and change a vault.")
		.version("0.0.0");

	program
		.command("version")
		.description("Print hob's version and protocol version as JSON.")
		.action(() => {
			process.stdout.write(`${JSON.stringify({ hob: program.version(), protocol: protocolVersion })}\n`);
		});

	return program;
}
