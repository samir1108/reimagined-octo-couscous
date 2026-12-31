import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Paint 4" detail="Let the hand lead." />;
}