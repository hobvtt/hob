import { PROTOCOL_VERSION } from "@hobvtt/protocol";
import { expect, it } from "vitest";
import { protocolVersion } from "./index.ts";

it("speaks the protocol package's version", () => {
	expect(protocolVersion).toBe(PROTOCOL_VERSION);
});
