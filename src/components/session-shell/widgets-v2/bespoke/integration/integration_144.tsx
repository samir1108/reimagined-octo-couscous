import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Close 3" detail="Close it gently." />;
}