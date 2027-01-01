import { sqlOne } from "./db";

export type LinkedAccount = {
  id: string;
  email: string;
  phone: string | null;
  signup_ip?: string | null;
  signup_device?: string | null;
};

export function accountsLookLinked(left: LinkedAccount, right: LinkedAccount): boolean {
  if (left.id === right.id) return true;
  if (left.email && right.email && left.email.toLowerCase() === right.email.toLowerCase()) return true;
  if (left.phone && right.phone && left.phone === right.phone) return true;
  if (left.signup_ip && right.signup_ip && left.signup_ip === right.signup_ip) return true;
  if (left.signup_device && right.signup_device && left.signup_device === right.signup_device) return true;
  return false;
}

export async function loadLinkedAccount(userId: string): Promise<LinkedAccount | null> {
  return sqlOne<LinkedAccount>(
    `select id, email, phone, signup_ip, signup_device from users where id = $1`,
    [userId],
  );
}

export async function usersAreLinked(leftUserId: string, rightUserId: string): Promise<boolean> {
  if (!leftUserId || !rightUserId) return false;
  if (leftUserId === rightUserId) return true;
  const [left, right] = await Promise.all([loadLinkedAccount(leftUserId), loadLinkedAccount(rightUserId)]);
  if (!left || !right) return false;
  return accountsLookLinked(left, right);
}
