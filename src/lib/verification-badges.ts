import { isValidAbn } from "./legal-identity";

export type VerificationBadgeState = {
  abnFormatChecked: boolean;
  licenceDetailsSupplied: boolean;
  operatorReviewed: boolean;
};

export function verificationBadgeState(input: {
  abn?: string | null;
  licenceNumber?: string | null;
  verificationStatus?: string | null;
}): VerificationBadgeState {
  return {
    abnFormatChecked: isValidAbn(input.abn),
    licenceDetailsSupplied: Boolean(input.licenceNumber && input.licenceNumber.trim()),
    operatorReviewed: input.verificationStatus === "Compliance Checked",
  };
}
