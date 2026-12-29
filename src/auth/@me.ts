import { Elysia, t } from "elysia";
import { getConnection } from "../connection";
import { jwtAccess } from "./setup";

const authMe = new Elysia().use(jwtAccess).get(
	"/@me",
	async ({ cookie: { access_token }, status, jwtAccess }) => {
		try {
			if (!access_token.value) {
				return status(401, "Unauthorized");
			}

			const payload = await jwtAccess.verify(access_token.value);
			if (!payload) {
				return status(403, "Forbidden");
			}

			const { id } = payload;

			const [user] = await getConnection().query(
				"SELECT users.id AS id, white_list.id AS whitelist_id, username, tag, avatar, banner, joined, role FROM `users` LEFT JOIN white_list ON users.id = white_list.id WHERE users.id=?",
				[id],
			);
			if (!user) return status(403, "Forbidden");

			const discordInfo = {
				id: user.id,
				name: user.username,
				tag: user.tag,
				avatar: user.avatar,
				banner: user.banner,
				isJoinedServer: user.joined,
				isWhitelisted: user.whitelist_id !== null,
				role: user.role,
			};

			return discordInfo;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	},
	{
		cookie: t.Object({
			access_token: t.Optional(t.String()),
			refresh_token: t.Optional(t.String()),
		}),
		detail: {
			tags: ["Authentication"],
		},
	},
);

export default authMe;
