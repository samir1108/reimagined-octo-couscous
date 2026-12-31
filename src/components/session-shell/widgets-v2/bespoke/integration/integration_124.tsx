import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration124Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Close 2" detail="Seal what matters." />;
}