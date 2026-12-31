import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Weave 4" detail="Seal what matters." />;
}