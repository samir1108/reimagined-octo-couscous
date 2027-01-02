import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observe 3" detail="Just the number." />;
}