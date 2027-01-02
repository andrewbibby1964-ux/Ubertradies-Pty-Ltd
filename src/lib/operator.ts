import { headers } from "next/headers";
import { getIdentity, type IdentityRequest } from "../../cursor/identity";
import { OPERATOR } from "./entity";

const OWNER_USER_ID = 587976688;

export async function isOperator(source?: IdentityRequest): Promise<boolean> {
  const identity = await getIdentity(source ?? (await headers()));
  if (!identity.verified || identity.kind !== "person") return false;
  if (identity.userId === OWNER_USER_ID) return true;
  const email = identity.email.toLowerCase();
  return email === OPERATOR.emails.admin || email === OPERATOR.emails.operations || email === OPERATOR.emails.owner;
}
