import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wave 4" detail="Soften and return." />;
}