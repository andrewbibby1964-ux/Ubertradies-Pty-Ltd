import { rateLimit, withRole } from "@/lib/api";
import { sql, sqlOne } from "@/lib/db";
import { getTradieByUserId } from "@/lib/queries";
import {
  MAX_DOCUMENT_BYTES,
  MAX_DOCUMENTS_PER_KIND,
  detectDocumentType,
  isDocumentKind,
  parseExpiryDate,
} from "@/lib/tradie-documents";
import { cleanText, jsonError, jsonOk } from "@/lib/validate";

export async function GET() {
  return withRole(["tradie"], async (user) => {
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before uploading documents.", 400);
    const documents = await sql<{
      id: string;
      kind: string;
      file_name: string;
      content_type: string;
      expiry_date: string | null;
      review_status: string;
      created_at: string;
    }>(
      `select id, kind, file_name, content_type, expiry_date::text as expiry_date, review_status, created_at::text as created_at
       from tradie_documents
       where tradie_id = $1
       order by created_at desc`,
      [profile.id],
    );
    return jsonOk({ documents });
  });
}

export async function POST(request: Request) {
  return withRole(["tradie"], async (user) => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`tradie-document:${user.id}`, 8, 10 * 60 * 1000))) {
      return jsonError("Too many document uploads. Try again later.", 429);
    }
    if (!(await rateLimit(`tradie-document-ip:${ip}`, 12, 10 * 60 * 1000))) {
      return jsonError("Too many document uploads. Try again later.", 429);
    }
    const profile = await getTradieByUserId(user.id);
    if (!profile) return jsonError("Save the provider profile before uploading documents.", 400);
    const form = await request.formData().catch(() => null);
    if (!form) return jsonError("Choose a document to upload.");
    const kind = form.get("kind");
    if (!isDocumentKind(kind)) return jsonError("Choose insurance, qualification, licence, or identity.");
    const file = form.get("document");
    if (!(file instanceof File)) return jsonError("Choose a PDF, JPEG, PNG, or WebP file.");
    if (file.size <= 0 || file.size > MAX_DOCUMENT_BYTES) {
      return jsonError("Each document must be a PDF or image under 8 MB.");
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const contentType = detectDocumentType(bytes);
    if (!contentType) return jsonError("Each document must be a PDF, JPEG, PNG, or WebP file.");
    const existing = await sqlOne<{ n: string }>(
      `select count(*)::text as n from tradie_documents where tradie_id = $1 and kind = $2`,
      [profile.id, kind],
    );
    if (Number(existing?.n ?? 0) >= MAX_DOCUMENTS_PER_KIND) {
      return jsonError(`You can keep up to ${MAX_DOCUMENTS_PER_KIND} ${kind} documents.`);
    }
    const expiry = parseExpiryDate(form.get("expiryDate"));
    const row = await sqlOne<{ id: string }>(
      `insert into tradie_documents (tradie_id, kind, file_name, content_type, file_bytes, expiry_date)
       values ($1, $2, $3, $4, $5, $6)
       returning id`,
      [profile.id, kind, cleanText(file.name, 120), contentType, Buffer.from(bytes), expiry],
    );
    if (!row) return jsonError("Could not save that document.", 500);
    if (profile.verification_status === "Unverified") {
      await sql(`update tradie_profiles set verification_status = 'Documents Submitted', updated_at = now() where id = $1`, [
        profile.id,
      ]);
    }
    return jsonOk({ id: row.id }, 201);
  });
}
