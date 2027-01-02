import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ocean Breath 3" detail="Soften and return." />;
}