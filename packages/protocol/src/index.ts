// Docs: TypeBox 1.x, https://github.com/sinclairzx81/typebox
import Type, { type Static } from "typebox";

/** The wire protocol's version; a client and server must agree on it. */
export const PROTOCOL_VERSION = 1;

/** The first message a client sends on a WebSocket. */
export const Hello = Type.Object({
	type: Type.Literal("hello"),
	protocol: Type.Integer({ minimum: 1 }),
});
export type Hello = Static<typeof Hello>;
