import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Paint 2" detail="Start with one mark." />;
}