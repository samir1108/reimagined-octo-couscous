import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pace 5" detail="Soften and return." />;
}