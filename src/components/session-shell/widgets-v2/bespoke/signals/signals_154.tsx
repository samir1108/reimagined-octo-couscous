import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Read 3" detail="What does the body report?" />;
}