import { SITE_NAME, SITE_URL } from "./seo";

export const SHARE_URL = SITE_URL;
export const SHARE_TEXT =
  "Uber Tradies is the local and international marketplace for trades, labour, training and professional services. Post a job or register for work at https://ubertradies.site.";
export const SHARE_EMAIL_SUBJECT = "Uber Tradies — local and international marketplace";

export type ShareLinks = {
  whatsapp: string;
  facebook: string;
  x: string;
  linkedin: string;
  email: string;
};

export function shareLinks(url = SHARE_URL, text = SHARE_TEXT, subject = SHARE_EMAIL_SUBJECT): ShareLinks {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const encodedBody = encodeURIComponent(`${text}\n\n${url}`);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    email: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodedBody}`,
  };
}

export function nativeSharePayload(url = SHARE_URL, text = SHARE_TEXT) {
  return {
    title: SITE_NAME,
    text,
    url,
  };
}
