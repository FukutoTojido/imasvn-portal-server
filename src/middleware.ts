import { Elysia } from "elysia";
import { jwtAccess } from "./auth/setup";
import { getConnection } from "./connection";
import { ROLE } from "./types";

export const token = new Elysia()
	.use(jwtAccess)
	.derive(
		{ as: "scoped" },
		async ({ jwtAccess, cookie: { access_token }, set }) => {
			if (!access_token.value) {
				set.status = 401;
				throw new Error("Unauthorized");
			}

			const payload = await jwtAccess.verify(access_token.value);
			if (!payload) {
				set.status = 403;
				throw new Error("Forbidden");
			}

			const [userData] = await getConnection().query(
				"SELECT * FROM users WHERE id=?",
				[payload.id],
			);

			if (!userData.joined) {
				set.status = 403;
				throw new Error(
					"Please join the iDOLM@STER Vietnam Discord server to gain access",
				);
			}

			return { userData };
		},
	);

export const privillage = new Elysia()
	.use(jwtAccess)
	.derive({ as: "scoped" }, async ({ jwtAccess, cookie: { access_token } }) => {
		if (!access_token.value) {
			throw new Error("Unauthorized");
		}

		const payload = await jwtAccess.verify(access_token.value);
		if (!payload) {
			throw new Error("Forbidden");
		}

		const [userData] = await getConnection().query(
			"SELECT * FROM users WHERE id=?",
			[payload.id],
		);

		if (userData.role !== ROLE.ADMIN) {
			throw new Error("Forbidden");
		}

		return { userData };
	});

export const sanctioned = new Elysia()
	.use(jwtAccess)
	.derive({ as: "scoped" }, async ({ jwtAccess, cookie: { access_token } }) => {
		if (!access_token.value) {
			throw new Error("Unauthorized");
		}

		const payload = await jwtAccess.verify(access_token.value);
		if (!payload) {
			throw new Error("Forbidden");
		}

		const [userData] = await getConnection().query(
			"SELECT * FROM sanction_list WHERE id=?",
			[payload.id],
		);

		if (true || userData) {
			throw new Error("FORBIDDEN");
		}

		return {};
	});

export const uac = new Elysia()
	.use(jwtAccess)
	.derive({ as: "scoped" }, async ({ jwtAccess, cookie: { access_token } }) => {
		if (!access_token.value) {
			return { userData: { role: null } };
		}

		const payload = await jwtAccess.verify(access_token.value);
		if (!payload) {
			return { userData: { role: null } };
		}

		const [userData] = await getConnection().query(
			"SELECT * FROM users WHERE id=?",
			[payload.id],
		);

		return { userData };
	});
