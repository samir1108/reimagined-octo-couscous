import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Carry 3" detail="Seal what matters." />;
}