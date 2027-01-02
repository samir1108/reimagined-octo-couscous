import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 3" detail="Stay a moment longer." />;
}