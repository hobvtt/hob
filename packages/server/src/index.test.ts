import { PROTOCOL_VERSION } from "@hobvtt/protocol";
import { expect, it, vi } from "vitest";
import { createProgram } from "./index.ts";

it("prints the version as JSON", async () => {
	const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);
	try {
		await createProgram().parseAsync(["version"], { from: "user" });
		expect(JSON.parse(String(write.mock.calls[0]?.[0]))).toEqual({ hob: "0.0.0", protocol: PROTOCOL_VERSION });
	} finally {
		write.mockRestore();
	}
});
