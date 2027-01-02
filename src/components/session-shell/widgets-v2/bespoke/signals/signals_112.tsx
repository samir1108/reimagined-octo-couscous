import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Track" detail="What does the body report?" />;
}