import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="One" detail="Seal what matters." />;
}