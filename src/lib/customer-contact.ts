export type SignedInContact = {
  email?: string | null;
  phone?: string | null;
};

export type CustomerContactView = {
  email: string;
  phone: string;
  hasEmail: boolean;
  hasPhone: boolean;
};

function cleanContactValue(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Contact details shown on the customer dashboard come only from the signed-in user record. */
export function customerContactView(user: SignedInContact | null | undefined): CustomerContactView {
  const email = cleanContactValue(user?.email);
  const phone = cleanContactValue(user?.phone);
  return {
    email,
    phone,
    hasEmail: email.length > 0,
    hasPhone: phone.length > 0,
  };
}
