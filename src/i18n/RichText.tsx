import { Fragment, type ReactNode } from "react";

/** Renders a translated sentence that contains elements, such as bold text or code, at `{0}`... */
export function RichText({
  text,
  parts,
}: {
  text: string;
  parts: ReactNode[];
}) {
  return text
    .split(/\{(\d+)\}/)
    .map((piece, i) => (
      <Fragment key={i}>{i % 2 === 1 ? parts[Number(piece)] : piece}</Fragment>
    ));
}
