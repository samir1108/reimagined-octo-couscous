import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bridge 3" detail="Seal what matters." />;
}