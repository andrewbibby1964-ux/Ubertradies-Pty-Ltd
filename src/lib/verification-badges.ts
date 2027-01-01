import { isNotApplicable } from "./credentials";
import { isValidAbn } from "./legal-identity";

export type VerificationBadgeState = {
  abnFormatChecked: boolean;
  abnChecked: boolean;
  licenceDetailsSupplied: boolean;
  licenceChecked: boolean;
  insuranceChecked: boolean;
  identityChecked: boolean;
  operatorReviewed: boolean;
};

export function verificationBadgeState(input: {
  abn?: string | null;
  licenceNumber?: string | null;
  verificationStatus?: string | null;
  abnChecked?: boolean | null;
  licenceChecked?: boolean | null;
  insuranceChecked?: boolean | null;
  identityChecked?: boolean | null;
}): VerificationBadgeState {
  const operatorReviewed = input.verificationStatus === "Compliance Checked";
  const licenceDetailsSupplied = Boolean(
    input.licenceNumber && input.licenceNumber.trim() && !isNotApplicable(input.licenceNumber),
  );
  return {
    abnFormatChecked: isValidAbn(input.abn),
    abnChecked: Boolean(input.abnChecked) && isValidAbn(input.abn),
    licenceDetailsSupplied,
    licenceChecked: Boolean(input.licenceChecked) && licenceDetailsSupplied,
    insuranceChecked: Boolean(input.insuranceChecked),
    identityChecked: Boolean(input.identityChecked),
    operatorReviewed,
  };
}

export function badgeImpliesFullyVerified(state: VerificationBadgeState): boolean {
  return state.abnChecked && state.licenceChecked && state.insuranceChecked && state.identityChecked;
}
