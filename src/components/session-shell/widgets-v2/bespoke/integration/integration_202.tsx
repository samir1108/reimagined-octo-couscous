import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Carry 6" detail="Seal what matters." />;
}