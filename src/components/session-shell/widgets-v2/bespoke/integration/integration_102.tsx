import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Carry" detail="Close it gently." />;
}