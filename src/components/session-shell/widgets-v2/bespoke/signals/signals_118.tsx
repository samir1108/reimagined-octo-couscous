import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Note" detail="What does the body report?" />;
}