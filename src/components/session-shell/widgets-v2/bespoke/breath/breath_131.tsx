import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Moon Breath 2" detail="Soften and return." />;
}