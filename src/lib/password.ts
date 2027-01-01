export const MIN_PASSWORD_LENGTH = 8;
/** bcrypt ignores everything after 72 bytes, so a longer password would match on its first part alone. */
export const MAX_PASSWORD_BYTES = 72;

/** Why a new password cannot be used, or null when it can. Sign-in does not call this, so old passwords keep working. */
export function newPasswordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return `That password is too long. Use up to ${MAX_PASSWORD_BYTES} characters, or fewer with accents or emoji.`;
  }
  return null;
}
