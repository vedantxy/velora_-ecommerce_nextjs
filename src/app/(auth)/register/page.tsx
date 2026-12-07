import { isGoogleAuthConfigured } from "@/auth";
import { RegisterFormClient } from "./RegisterFormClient";

export default function RegisterPage() {
  return <RegisterFormClient googleEnabled={isGoogleAuthConfigured} />;
}
