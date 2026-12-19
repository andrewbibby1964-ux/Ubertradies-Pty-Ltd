import { headers } from "next/headers";
import { getIdentity, type IdentityRequest } from "../../cursor/identity";
import { getCurrentUser } from "./auth";

const OWNER_USER_ID = 587976688;
const OWNER_EMAIL = "structural1964@gmail.com";

export async function isOperator(source?: IdentityRequest): Promise<boolean> {
  const session = await getCurrentUser();
  if (session?.role === "admin" && !session.is_demo) return true;

  const identity = await getIdentity(source ?? (await headers()));
  if (!identity.verified || identity.kind !== "person") return false;
  if (identity.userId === OWNER_USER_ID) return true;
  return identity.email.toLowerCase() === OWNER_EMAIL;
}
