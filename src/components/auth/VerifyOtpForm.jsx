import { Clock, Mail, ShieldCheck } from "lucide-react";
import { InputOTP } from "../ui/input-otp";
import { RecoveryHeading, RecoveryError, RecoverySubmit } from "./RecoveryControls";

export function VerifyOtpForm({ email, otp, onOtpChange, onSubmit, onEditEmail, onResend, remaining, resendWait, submitting, pendingAction, error, notice }) {
  return (
    <>
      <RecoveryHeading icon={ShieldCheck} title="Verify your email" description="If an account exists with this email, a verification code will be sent. Enter the six-digit code to continue." />
      <div className="ifc-recovery-email-pill">
        <Mail size={14} aria-hidden="true" />
        <span>{email}</span>
        <button className="ifc-recovery-link" type="button" disabled={submitting} onClick={onEditEmail}>Edit</button>
      </div>
      <RecoveryError message={error} />
      {notice && <p className="ifc-recovery-notice" role="status">{notice}</p>}
      <form className="ifc-auth-form" onSubmit={onSubmit} aria-busy={submitting}>
        <div className="ifc-auth-field">
          <label htmlFor="ifc-recovery-otp">Verification code</label>
          <InputOTP id="ifc-recovery-otp" value={otp} onChange={onOtpChange} disabled={submitting} invalid={Boolean(error)} aria-describedby="ifc-recovery-otp-timer" autoFocus />
        </div>
        <div className="ifc-recovery-timer" id="ifc-recovery-otp-timer">
          <Clock size={14} aria-hidden="true" />
          {remaining ? "Estimated time remaining: " + remaining : "Code may have expired. Request a new code."}
        </div>
        <RecoverySubmit label="Verify OTP" pendingLabel="Verifying code…" submitting={submitting && pendingAction === "verify"} disabled={submitting || otp.length !== 6} />
        <div className="ifc-recovery-resend">
          <span>Didn't receive the code?</span>
          <button className="ifc-recovery-link" type="button" onClick={onResend} disabled={submitting || resendWait > 0}>
            {pendingAction === "resend" ? "Sending…" : resendWait > 0 ? "Resend in " + resendWait + "s" : "Resend code"}
          </button>
        </div>
      </form>
    </>
  );
}
