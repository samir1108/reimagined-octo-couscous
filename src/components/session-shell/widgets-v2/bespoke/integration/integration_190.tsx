import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Harvest 5" detail="Seal what matters." />;
}