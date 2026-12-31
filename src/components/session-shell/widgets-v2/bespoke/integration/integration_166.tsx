import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Integrate 4" detail="Seal what matters." />;
}