import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pulse" detail="What does the body report?" />;
}