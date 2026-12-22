import { Elysia, file, t } from "elysia";
import { sanctioned } from "../../middleware";

const assets = new Elysia().use(sanctioned).get(
	"/:episode/assets/:assets",
	async ({ params: { id, episode, assets } }) => {
		return file(`public/anime/${id}-${episode}/${assets}`);
	},
	{
		params: t.Object({
			id: t.Number(),
			episode: t.Number(),
			assets: t.String(),
		}),
	},
);

export default assets;
