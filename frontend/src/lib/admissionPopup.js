/* Opens the one shared Admissions popup (the same one that appears automatically).
   emailKind picks the email category: "admission", "career" or "hiring". */
export function openAdmissionPopup({ heading, emailKind = "admission" } = {}) {
  window.dispatchEvent(new CustomEvent("zeakus:open-admission", { detail: { heading, emailKind } }));
}
