import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention159Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sharp 3" detail="Soften and return." />;
}