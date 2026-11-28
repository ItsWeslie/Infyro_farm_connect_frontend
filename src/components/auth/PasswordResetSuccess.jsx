import UseAnimations from "react-useanimations";
import arrowRight from "react-useanimations/lib/arrowRight";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { DialogTitle, DialogDescription } from "../ui/dialog";

export function PasswordResetSuccess({ onContinue }) {
  return (
    <div className="ifc-recovery-success">
      <div className="ifc-auth-heading">
        <div className="ifc-recovery-title-row">
          <span className="ifc-recovery-success-icon"><CheckCircle2 size={25} aria-hidden="true" /></span>
          <DialogTitle>Password reset successful</DialogTitle>
        </div>
        <DialogDescription>Your password has been updated. You can now sign in using your new password.</DialogDescription>
      </div>
      <div className="ifc-recovery-success-note"><ShieldCheck size={20} aria-hidden="true" /><span>For your security, previous sessions have been signed out.</span></div>
      <div className="ifc-auth-form">
        <button type="button" className="button-primary ifc-auth-submit" onClick={onContinue} autoFocus>Back to sign in <UseAnimations animation={arrowRight} size={18} interaction="hover" strokeColor="currentColor" render={(eventProps, animationProps) => <span {...eventProps} {...animationProps} aria-hidden="true" />} /></button>
      </div>
    </div>
  );
}
