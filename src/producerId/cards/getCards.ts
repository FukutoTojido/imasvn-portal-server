import { Elysia, t } from "elysia";
import { getConnection } from "../../connection";

const getCards = new Elysia().get(
	"/",
	async ({ params: { id }, status }) => {
		try {
			const cards = await getConnection().query(
				`SELECT * FROM cards WHERE pid=?`,
				[id],
			);

			const [user] = await getConnection().query(
				`SELECT * FROM users WHERE pid=?`,
				[id],
			);
			if (!user) {
				return cards;
			}

			const [sanctioned] = await getConnection().query(
				"SELECT * FROM sanction_list WHERE id=?",
				[user.id],
			);
			if (sanctioned) {
				throw new Error("Forbidden");
			}

			return cards;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	},
	{
		params: t.Object({
			id: t.String(),
		}),
		detail: {
			tags: ["Card"],
		},
	},
);

export default getCards;
