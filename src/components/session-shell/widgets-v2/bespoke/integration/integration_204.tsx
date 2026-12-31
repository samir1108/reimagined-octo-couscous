import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Close 6" detail="Close it gently." />;
}