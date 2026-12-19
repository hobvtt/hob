import { expect, it } from "vitest";
import { PACKAGE } from "./index.ts";

it("loads", () => {
	expect(PACKAGE).toBe("@hobvtt/rules");
});
