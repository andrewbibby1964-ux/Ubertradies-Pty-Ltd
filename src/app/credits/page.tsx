import PaymentsPage, { metadata as paymentsMetadata } from "../payments/page";

export const metadata = {
  ...paymentsMetadata,
  alternates: { canonical: "/payments" },
};

export default PaymentsPage;
