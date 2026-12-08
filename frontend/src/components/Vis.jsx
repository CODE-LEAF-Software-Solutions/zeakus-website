import { useCms } from "../lib/cms";

/* Renders its children unless the admin hid this section (Admin → Show / Hide). */
export default function Vis({ page, id, children }) {
  const { isSectionHidden } = useCms();
  if (isSectionHidden(page, id)) return null;
  return children;
}
