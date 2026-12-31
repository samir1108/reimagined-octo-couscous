import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration174Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bridge 4" detail="Close it gently." />;
}