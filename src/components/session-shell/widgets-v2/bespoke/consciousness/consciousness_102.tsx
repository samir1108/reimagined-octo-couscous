import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Awareness" detail="Nothing to become." />;
}