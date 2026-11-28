import { useState } from "react";
import { Input } from "./input";

// Single native input with shadcn-style visual slots. The native input
// preserves keyboard editing, paste, autofill and screen-reader semantics.
export function InputOTP({ id, value, onChange, disabled = false, invalid = false, ...props }) {
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  function readSelection(event) {
    const input = event.currentTarget;
    setSelection({ start: input.selectionStart ?? value.length, end: input.selectionEnd ?? value.length });
  }

  return (
    <div className="ifc-recovery-otp" data-invalid={invalid || undefined}>
      <Input
        {...props}
        id={id}
        className="ifc-recovery-otp-native"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        pattern="[0-9]{6}"
        required
        value={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onFocus={readSelection}
        onSelect={readSelection}
        onChange={(event) => {
          const next = event.target.value.replace(/[^0-9]/g, "").slice(0, 6);
          const caret = Math.min(event.target.selectionStart ?? next.length, next.length);
          onChange(next);
          setSelection({ start: caret, end: caret });
        }}
        onPaste={(event) => {
          const pasted = event.clipboardData.getData("text").replace(/[^0-9]/g, "");
          if (!pasted) return;
          event.preventDefault();
          const input = event.currentTarget;
          const start = input.selectionStart ?? value.length;
          const end = input.selectionEnd ?? value.length;
          const next = pasted.length >= 6 ? pasted.slice(0, 6) : (value.slice(0, start) + pasted + value.slice(end)).slice(0, 6);
          onChange(next);
          const caret = pasted.length >= 6 ? 6 : Math.min(start + pasted.length, next.length);
          requestAnimationFrame(() => {
            if (input.isConnected) input.setSelectionRange(caret, caret);
          });
          setSelection({ start: caret, end: caret });
        }}
      />
      <div className="ifc-recovery-otp-slots" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className={"ifc-recovery-otp-slot" + (index === 3 ? " is-separated" : "") + (index === Math.min(selection.start, 5) || (index >= selection.start && index < selection.end) ? " is-active" : "")}>
            {value[index] || <span>·</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
