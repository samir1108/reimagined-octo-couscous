import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Heart 3" detail="Track it honestly." />;
}