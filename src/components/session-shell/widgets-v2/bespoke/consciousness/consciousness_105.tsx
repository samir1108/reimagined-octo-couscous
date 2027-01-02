import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self" detail="Be the looking." />;
}