import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Weave" detail="Seal what matters." />;
}