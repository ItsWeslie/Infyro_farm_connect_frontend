import { CheckCircle2, Circle } from "lucide-react";

const PASSWORD_HELP = "Use only letters, numbers and these special characters: !@#$%^&*()";

export function PasswordRequirements({ password, maxLength, id = "ifc-auth-password-rules" }) {
  const rules = [
    [maxLength ? `8–${maxLength} characters` : "At least 8 characters", password.length >= 8 && (!maxLength || password.length <= maxLength)],
    ["Uppercase and lowercase letters", /[A-Z]/.test(password) && /[a-z]/.test(password)],
    ["At least one number", /[0-9]/.test(password)],
    ["At least one special character", /[!@#$%^&*()]/.test(password)],
  ];
  const met = rules.filter(([, valid]) => valid).length;
  const validCharacters = /^[A-Za-z0-9!@#$%^&*()]*$/.test(password);
  return (
    <div className="ifc-auth-requirements" id={id}>
      <div className="ifc-auth-requirements-head">
        <strong>Password requirements</strong>
        <span className={met === 4 && validCharacters ? "is-met" : ""} aria-live="polite">{met}/4 met</span>
      </div>
      <div className="ifc-auth-requirements-meter" aria-hidden="true">
        {rules.map(([label], index) => <i key={label} className={index < met ? "is-met" : ""} />)}
      </div>
      <ul>
        {rules.map(([label, valid]) => (
          <li key={label} className={valid ? "is-met" : ""}>
            {valid ? <CheckCircle2 size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
            <span className="sr-only">{valid ? "Met: " : "Not met: "}</span>{label}
          </li>
        ))}
      </ul>
      <p className={!validCharacters ? "is-invalid" : ""}>{PASSWORD_HELP}</p>
    </div>
  );
}
