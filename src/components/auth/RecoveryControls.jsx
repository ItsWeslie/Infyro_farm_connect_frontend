import UseAnimations from "react-useanimations";
import alertCircle from "react-useanimations/lib/alertCircle";
import arrowRight from "react-useanimations/lib/arrowRight";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { DialogDescription, DialogTitle } from "../ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

export function RecoveryHeading({ icon: Icon, title, description }) {
  return (
    <div className="ifc-auth-heading ifc-recovery-heading">
      <div className="ifc-recovery-title-row">
        <span className="ifc-recovery-icon"><Icon size={22} aria-hidden="true" /></span>
        <DialogTitle>{title}</DialogTitle>
      </div>
      <DialogDescription>{description}</DialogDescription>
    </div>
  );
}

export function RecoveryProgress({ step }) {
  const steps = ["Email", "Verification", "Reset password"];
  return (
    <ol className="ifc-recovery-progress" aria-label="Password recovery progress">
      {steps.map((label, index) => (
        <li key={label} className={index <= step ? "is-reached" : ""} aria-current={index === step ? "step" : undefined}>
          <span aria-hidden="true" />
          <small>{label}{index < step && <span className="sr-only"> completed</span>}</small>
        </li>
      ))}
    </ol>
  );
}

export function RecoveryError({ message }) {
  if (!message) return null;
  return (
    <Alert variant="destructive" className="ifc-auth-error" role="alert">
      <span className="ifc-auth-error-icon" aria-hidden="true">
        <UseAnimations animation={alertCircle} size={22} interaction="loop" strokeColor="currentColor" />
      </span>
      <div>
        <AlertTitle>Unable to continue</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </div>
    </Alert>
  );
}

export function RecoverySubmit({ label, pendingLabel, submitting, disabled = false }) {
  return (
    <button type="submit" className="button-primary ifc-auth-submit" disabled={submitting || disabled}>
      {submitting ? (
        <><LoaderCircle size={16} className="ifc-auth-spinner" aria-hidden="true" />{pendingLabel}</>
      ) : (
        <>{label}<UseAnimations animation={arrowRight} size={18} interaction="hover" strokeColor="currentColor" render={(eventProps, animationProps) => <span {...eventProps} {...animationProps} aria-hidden="true" />} /></>
      )}
    </button>
  );
}

export function RecoveryBack({ onClick, disabled }) {
  return (
    <div className="ifc-auth-footer">
      <button type="button" onClick={onClick} disabled={disabled}><ArrowLeft size={13} aria-hidden="true" /> Back to sign in</button>
    </div>
  );
}
