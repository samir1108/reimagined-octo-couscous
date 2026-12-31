import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Carry 4" detail="Close it gently." />;
}