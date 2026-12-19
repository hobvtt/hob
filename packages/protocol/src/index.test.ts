import Value from "typebox/value";
import { describe, expect, it } from "vitest";
import { Hello, PROTOCOL_VERSION } from "./index.ts";

describe("Hello", () => {
	it("accepts a client's hello", () => {
		expect(Value.Check(Hello, { type: "hello", protocol: PROTOCOL_VERSION })).toBe(true);
	});

	it("rejects a hello without a protocol version", () => {
		expect(Value.Check(Hello, { type: "hello" })).toBe(false);
	});
});
