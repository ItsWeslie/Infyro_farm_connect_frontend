import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import UseAnimations from "react-useanimations";
import animatedLogOut from "react-useanimations/lib/logOut";
import { CheckCircle2, LogOut, TriangleAlert } from "lucide-react";

const copy = {
  pending: ["Signing you out…", "Securely closing your farm session."],
  success: ["Signed out successfully", "See you again!"],
  unconfirmed: ["Local sign-out completed", "Server session revocation could not be confirmed."],
};

function LogoutOverlay({ phase }) {
  const reduceMotion = useReducedMotion();
  const overlayRef = useRef(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => overlayRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const pending = phase === "pending";
  const confirmed = phase === "success";
  const [title, description] = copy[phase];
  const Icon = pending ? LogOut : confirmed ? CheckCircle2 : TriangleAlert;

  return (
    <motion.div
      ref={overlayRef}
      className="ifc-logout-overlay"
      data-phase={phase}
      tabIndex={-1}
      initial={{ opacity: reduceMotion ? 1 : 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeOut" }}
    >
      <motion.div
        className="ifc-logout-panel"
        initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 8, scale: reduceMotion ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
      >
        <div className="ifc-logout-status" role="status" aria-live="polite" aria-atomic="true">
          <motion.span
            key={phase}
            className="ifc-logout-icon"
            initial={{ scale: reduceMotion ? 1 : 0.85, opacity: reduceMotion ? 1 : 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
            aria-hidden="true"
          >
            {pending && !reduceMotion ? (
              <UseAnimations animation={animatedLogOut} size={32} interaction="loop" strokeColor="currentColor" />
            ) : (
              <Icon size={32} strokeWidth={1.7} />
            )}
          </motion.span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="ifc-logout-progress" data-pending={pending} aria-hidden="true"><span /></div>
      </motion.div>
    </motion.div>
  );
}

export function LogoutTransition({ phase }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {Object.hasOwn(copy, phase) && <LogoutOverlay key="logout-overlay" phase={phase} />}
    </AnimatePresence>,
    document.body,
  );
}
