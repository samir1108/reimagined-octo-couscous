import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative155Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern 3" detail="Let the hand lead." />;
}