import { SITE_URL } from "./seo";

export const INDEXNOW_KEY = "ubertradies-site-indexnow-key";
export const INDEXNOW_KEY_PATH = `/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_HOST = "ubertradies.site";

export function indexNowKeyLocation(): string {
  return `${SITE_URL}${INDEXNOW_KEY_PATH}`;
}

export function indexNowPayload(urlList: string[]) {
  return {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: indexNowKeyLocation(),
    urlList,
  };
}
