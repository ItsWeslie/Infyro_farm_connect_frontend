import { useState } from "react";
import { Clock, Eye, EyeOff, Lock } from "lucide-react";
import { Input } from "../ui/input";
import { PasswordRequirements } from "./PasswordRequirements";
import { RecoveryHeading, RecoveryError, RecoverySubmit } from "./RecoveryControls";

const RESET_PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[!@#$%^&*()])[A-Za-z0-9!@#$%^&*()]{8,72}$/;

function PasswordField({ id, label, value, onChange, disabled, autoFocus, describedBy }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="ifc-auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="ifc-auth-input-wrap">
        <Lock size={16} aria-hidden="true" />
        <Input id={id} type={visible ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={72} placeholder={label === "New password" ? "Enter new password" : "Re-enter new password"} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} aria-describedby={describedBy} autoFocus={autoFocus} />
        <button className="ifc-auth-password-toggle" type="button" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()} aria-controls={id} aria-pressed={visible} disabled={disabled} onClick={() => setVisible((previous) => !previous)}>
          <span className="ifc-auth-eye" key={String(visible)}>{visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}</span>
        </button>
      </div>
    </div>
  );
}

export function ResetPasswordForm({ onReset, onError, onRestart, remaining, submitting, error }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const matches = confirm.length > 0 && password === confirm;
  const expired = !remaining;
  function submit(event) {
    event.preventDefault();
    if (submitting || expired) return;
    if (!RESET_PASSWORD_PATTERN.test(password)) {
      onError("Use 8–72 characters and meet all password requirements.");
      return;
    }
    if (password !== confirm) {
      onError("Passwords do not match.");
      return;
    }
    onReset(password, confirm);
  }

  return (
    <>
      <RecoveryHeading icon={Lock} title="Create new password" description="Choose a strong password to secure your farm workspace." />
      <RecoveryError message={error} />
      <form className="ifc-auth-form" onSubmit={submit} aria-busy={submitting}>
        <PasswordField id="ifc-recovery-password" label="New password" value={password} onChange={(value) => { setPassword(value); onError(""); }} disabled={submitting || expired} autoFocus describedBy="ifc-recovery-password-rules" />
        <PasswordRequirements password={password} maxLength={72} id="ifc-recovery-password-rules" />
        <PasswordField id="ifc-recovery-confirm" label="Confirm password" value={confirm} onChange={(value) => { setConfirm(value); onError(""); }} disabled={submitting || expired} describedBy="ifc-recovery-match" />
        <p id="ifc-recovery-match" className={"ifc-recovery-match" + (confirm ? matches ? " is-match" : " is-mismatch" : "")} aria-live="polite">{confirm ? matches ? "Passwords match" : "Passwords do not match" : ""}</p>
        <div className="ifc-recovery-timer"><Clock size={14} aria-hidden="true" />{expired ? "Reset session expired." : "Reset session expires in " + remaining}</div>
        {expired && !submitting ? (
          <button type="button" className="button-primary ifc-auth-submit" onClick={onRestart}>Request a new code</button>
        ) : (
          <RecoverySubmit label="Reset password" pendingLabel="Resetting password…" submitting={submitting} disabled={expired} />
        )}
      </form>
    </>
  );
}
