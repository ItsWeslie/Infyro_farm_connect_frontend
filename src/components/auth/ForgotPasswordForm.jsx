import { Mail } from "lucide-react";
import { Input } from "../ui/input";
import { RecoveryHeading, RecoverySubmit, RecoveryError } from "./RecoveryControls";

export function ForgotPasswordForm({ email, onEmailChange, onSubmit, submitting, error }) {
  return (
    <>
      <RecoveryHeading icon={Mail} title="Forgot password?" description="Enter your registered email address to receive a verification code." />
      <RecoveryError message={error} />
      <form className="ifc-auth-form" onSubmit={onSubmit} aria-busy={submitting}>
        <div className="ifc-auth-field">
          <label htmlFor="ifc-recovery-email">Email address</label>
          <div className="ifc-auth-input-wrap">
            <Mail size={16} aria-hidden="true" />
            <Input id="ifc-recovery-email" type="email" name="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={email} disabled={submitting} onChange={(event) => onEmailChange(event.target.value)} autoFocus />
          </div>
        </div>
        <RecoverySubmit label="Send verification code" pendingLabel="Sending code…" submitting={submitting} />
      </form>
    </>
  );
}
