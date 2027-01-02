const XML_ENTITY_PATTERN = /&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g;

const NAMED_XML_ENTITIES = ["amp", "lt", "gt", "quot", "apos"] as const;
type NamedXmlEntity = (typeof NAMED_XML_ENTITIES)[number];

function isNamedXmlEntity(value: string): value is NamedXmlEntity {
  return (NAMED_XML_ENTITIES as readonly string[]).includes(value);
}

function decodeNamedXmlEntity(entity: NamedXmlEntity): string {
  switch (entity) {
    case "amp":
      return "&";
    case "lt":
      return "<";
    case "gt":
      return ">";
    case "quot":
      return '"';
    case "apos":
      return "'";
    default: {
      const exhaustive: never = entity;
      return exhaustive;
    }
  }
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function decodeXmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (entity, body: string) => {
    if (isNamedXmlEntity(body)) return decodeNamedXmlEntity(body);
    const codePoint = body.startsWith("#x")
      ? Number.parseInt(body.slice(2), 16)
      : Number.parseInt(body.slice(1), 10);
    if (!Number.isFinite(codePoint)) return entity;
    return String.fromCodePoint(codePoint);
  });
}

export function hasUnescapedXmlMarkup(value: string): boolean {
  if (/[<>]/.test(value)) return true;
  const withoutEntities = value.replace(XML_ENTITY_PATTERN, "");
  return withoutEntities.includes("&");
}
