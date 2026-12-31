import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Unify 5" detail="Seal what matters." />;
}