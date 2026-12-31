import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="One 4" detail="Seal what matters." />;
}