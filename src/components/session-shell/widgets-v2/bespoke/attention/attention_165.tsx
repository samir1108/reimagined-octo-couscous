import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Attend 4" detail="Soften and return." />;
}