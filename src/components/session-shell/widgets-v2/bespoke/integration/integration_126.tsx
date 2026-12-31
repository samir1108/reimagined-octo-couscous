import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration126Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Integrate 2" detail="Close it gently." />;
}