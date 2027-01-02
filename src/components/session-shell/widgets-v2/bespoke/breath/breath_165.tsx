import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 4" detail="Let attention rest here." />;
}