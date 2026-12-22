import { Elysia, t } from "elysia";
import { getConnection } from "../../connection";

const getCard = new Elysia().get(
	"/:cid",
	async ({ params: { cid }, status }) => {
		try {
			const [card] = await getConnection().query(
				`SELECT * FROM cards WHERE id=?`,
				[cid],
			);
			if (!card) {
				return card;
			}

			const [user] = await getConnection().query(
				"SELECT * FROM users WHERE pid=?",
				[card.pid],
			);
			if (!user) {
				return card;
			}

			const [sanctioned] = await getConnection().query(
				"SELECT * FROM sanction_list WHERE id=?",
				[user.id],
			);
			if (sanctioned) {
				return null;
			}

			return card;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	},
	{
		params: t.Object({
			id: t.String(),
			cid: t.String(),
		}),
		detail: {
			tags: ["Card"],
		},
	},
);

export default getCard;
