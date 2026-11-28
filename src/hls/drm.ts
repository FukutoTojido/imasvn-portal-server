import axios from "axios";
import { Elysia, t } from "elysia";
import { getConnection } from "../connection";

const DRM = new Elysia({
	detail: {
		tags: ["Live"],
	},
})
	.post(
		"/drm/:id",
		async ({ body, status, params: { id } }) => {
			try {
				const [entry] = await getConnection().query(
					`SELECT * FROM (hls_url) WHERE id=?`,
					[id],
				);
				if (!entry) {
					return status(500, "Internal Server Error");
				}

				const licenseUrl = process.env.X_LICENSE ?? "";
				const response = await fetch(licenseUrl, {
					method: "POST",
					body: body as ArrayBuffer,
					headers: {
						"content-type": "application/octet-stream",
						[process.env.X_S_LABEL as string]: process.env.X_S as string,
					},
				});

				if (!response.ok) {
					console.log(await response.json());
					throw new Error("Cannot request key");
				}

				const res = await response.arrayBuffer();
				return status(200, res);
			} catch (e) {
				console.error(e);
				return status(500, "Error hehe");
			}
		},
		{
			body: t.Optional(t.Any()),
		},
	)
	.get("/token", async ({ status }) => {
		try {
			const { data: bearer } = await axios.get(
				`${process.env.TOKEN_URL}?t=${Date.now()}`,
			);
			return bearer;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	})
	.get("/vod/:id", async ({ params: { id }, status }) => {
		try {
			const { data } = await axios.get(
				`${process.env.X_WHAT_THE_FUCK}/vod/contents/${id}?t=${Date.now()}`,
			);
			return data;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	})
	.get("/live/:id", async ({ params: { id }, status }) => {
		try {
			const { data } = await axios.get(
				`${process.env.X_WHAT_THE_FUCK}/live/events/${id}?embed=channel&t=${Date.now()}`,
			);
			return data;
		} catch (e) {
			console.error(e);
			return status(500, "Internal Server Error");
		}
	});

export default DRM;
