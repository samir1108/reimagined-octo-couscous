import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="One 2" detail="Close it gently." />;
}