import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Track 4" detail="What does the body report?" />;
}