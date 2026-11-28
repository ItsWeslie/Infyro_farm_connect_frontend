import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { VerifyOtpForm } from "./VerifyOtpForm";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { PasswordResetSuccess } from "./PasswordResetSuccess";
import { RecoveryBack, RecoveryProgress } from "./RecoveryControls";

const EMAIL_PATTERN = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
// The forgot-password response is intentionally generic, so these are
// estimates based on the configured backend defaults, not server guarantees.
const OTP_LIFETIME_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

function formatRemaining(deadline, now) {
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  if (!seconds) return "";
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

function recoveryError(cause, action) {
  if (cause?.status === 429) return "Too many requests. Please try again later.";
  // Never expose account-specific OTP errors returned by the API.
  if (action === "verify" && cause?.status === 400) return "Invalid or expired verification code. Try again or request a new code.";
  if (action === "send" || action === "resend") return "Unable to request a verification code. Please try again.";
  if (action === "verify") return "Unable to verify the code. Please try again.";
  return "Unable to reset your password. Please try again.";
}

export function PasswordRecovery({ initialEmail, submitting, setSubmitting, onBackToLogin }) {
  const { forgotPassword, verifyOtp, resetPassword } = useAuth();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState(initialEmail || "");
  const [challenge, setChallenge] = useState(null);
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState(null);
  const [resetExpiresAt, setResetExpiresAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [pendingAction, setPendingAction] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pending = useRef(false);

  useEffect(() => {
    if (step !== "otp" && step !== "password") return undefined;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [step]);

  async function execute(action, work, onFailure) {
    if (pending.current || submitting) return;
    pending.current = true;
    setSubmitting(true);
    setPendingAction(action);
    setError("");
    setNotice("");
    try {
      await work();
    } catch (cause) {
      if (onFailure) onFailure(cause);
      else setError(recoveryError(cause, action));
    } finally {
      pending.current = false;
      setPendingAction("");
      setSubmitting(false);
    }
  }

  function backToLogin() {
    if (pending.current || submitting) return;
    setResetToken(null);
    setOtp("");
    onBackToLogin(email.trim());
  }

  function editEmail() {
    if (pending.current || submitting) return;
    setResetToken(null);
    setResetExpiresAt(0);
    setOtp("");
    setError("");
    setNotice("");
    setStep("email");
  }

  async function requestCode(resend = false) {
    if (pending.current || submitting) return;
    const target = email.trim();
    if (target.length > 254 || !EMAIL_PATTERN.test(target)) {
      setError("Enter a valid email address.");
      return;
    }
    // Reuse the current verification screen if the same email is edited
    // during its local cooldown. The backend still enforces actual limits.
    if (challenge && target === challenge.email && Date.now() < challenge.resendAt) {
      if (!resend) {
        setNow(Date.now());
        setError("");
        setStep("otp");
      }
      return;
    }
    await execute(resend ? "resend" : "send", async () => {
      const requestedAt = Date.now();
      await forgotPassword(target);
      const receivedAt = Date.now();
      setEmail(target);
      setOtp("");
      setResetToken(null);
      setResetExpiresAt(0);
      setChallenge({ email: target, expiresAt: requestedAt + OTP_LIFETIME_MS, resendAt: receivedAt + RESEND_COOLDOWN_MS });
      setNow(receivedAt);
      setStep("otp");
      if (resend) setNotice("If an account exists with this email, another code will be sent.");
    });
  }

  async function handleVerify(event) {
    event.preventDefault();
    if (!challenge || !/^[0-9]{6}$/.test(otp)) {
      setError("Enter the complete six-digit verification code.");
      return;
    }
    await execute("verify", async () => {
      const startedAt = Date.now();
      const result = await verifyOtp(challenge.email, otp);
      const lifetime = Number(result?.expiresIn);
      if (typeof result?.resetToken !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(result.resetToken) || !Number.isFinite(lifetime) || lifetime <= 0) {
        throw new Error("Invalid verification response");
      }
      setResetToken(result.resetToken);
      setResetExpiresAt(startedAt + lifetime * 1000);
      setNow(Date.now());
      setOtp("");
      setStep("password");
    });
  }

  async function handleReset(newPassword, confirmPassword) {
    if (!resetToken || Date.now() >= resetExpiresAt) {
      setNow(Date.now());
      setError("Your reset session expired. Request a new code.");
      return;
    }
    await execute("reset", async () => {
      await resetPassword({ resetToken, newPassword, confirmPassword });
      setResetToken(null);
      setResetExpiresAt(0);
      setChallenge(null);
      setOtp("");
      setStep("success");
    }, (cause) => {
      if (cause?.status === 400 && cause?.code === "INVALID_TOKEN") {
        setResetToken(null);
        setResetExpiresAt(0);
        setChallenge(null);
        setOtp("");
        setStep("email");
        setError("Your reset session is invalid or expired. Request a new code.");
      } else {
        setError(recoveryError(cause, "reset"));
      }
    });
  }

  function restartRecovery() {
    if (pending.current || submitting) return;
    setChallenge(null);
    editEmail();
  }

  if (step === "success") return <PasswordResetSuccess onContinue={backToLogin} />;

  return (
    <div className="ifc-recovery-screen" key={step}>
      <RecoveryProgress step={["email", "otp", "password"].indexOf(step)} />
      {step === "email" && <ForgotPasswordForm email={email} onEmailChange={(value) => { setEmail(value); setError(""); }} onSubmit={(event) => { event.preventDefault(); requestCode(); }} submitting={submitting} error={error} />}
      {step === "otp" && <VerifyOtpForm email={challenge?.email || email} otp={otp} onOtpChange={(value) => { setOtp(value); setError(""); }} onSubmit={handleVerify} onEditEmail={editEmail} onResend={() => requestCode(true)} remaining={formatRemaining(challenge?.expiresAt || 0, now)} resendWait={Math.max(0, Math.ceil(((challenge?.resendAt || 0) - now) / 1000))} submitting={submitting} pendingAction={pendingAction} error={error} notice={notice} />}
      {step === "password" && <ResetPasswordForm onReset={handleReset} onError={setError} onRestart={restartRecovery} remaining={formatRemaining(resetExpiresAt, now)} submitting={submitting} error={error} />}
      <RecoveryBack onClick={backToLogin} disabled={submitting} />
    </div>
  );
}
