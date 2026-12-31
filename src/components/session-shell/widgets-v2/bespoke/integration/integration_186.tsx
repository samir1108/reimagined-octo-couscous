import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Integrate 5" detail="Close it gently." />;
}