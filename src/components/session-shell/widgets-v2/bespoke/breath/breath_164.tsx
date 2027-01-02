import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coherent 4" detail="One breath at a time." />;
}