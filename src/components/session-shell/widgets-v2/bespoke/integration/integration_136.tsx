import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Unify 2" detail="Seal what matters." />;
}