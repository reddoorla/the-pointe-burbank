import { error } from "@sveltejs/kit";
import { redirectToPreviewURL } from "@prismicio/svelte/kit";
import { createClient, linkResolver } from "$lib/prismicio";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ fetch, request, cookies }) => {
  // No Prismic id holds a backslash or a control character, and @prismicio/client
  // does not escape `\` in its query, so Prismic would refuse it and this would
  // answer 500. The same check as loadPage's (src/lib/page-load.ts).
  const documentId = new URL(request.url).searchParams.get("documentId") ?? "";
  if (/[\\\p{Cc}]/u.test(documentId)) error(400, "Bad documentId");

  const client = createClient({ fetch });

  return await redirectToPreviewURL({
    client: {
      resolvePreviewURL: (args) => client.resolvePreviewURL({ ...args, linkResolver }),
    },
    request,
    cookies,
  });
};
