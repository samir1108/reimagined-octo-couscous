import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Emptiness" detail="Be the looking." />;
}