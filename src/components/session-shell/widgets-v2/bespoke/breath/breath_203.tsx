import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Box Breath 6" detail="Soften and return." />;
}