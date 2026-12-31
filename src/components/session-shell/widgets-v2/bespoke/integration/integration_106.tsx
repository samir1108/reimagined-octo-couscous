import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Integrate" detail="Seal what matters." />;
}