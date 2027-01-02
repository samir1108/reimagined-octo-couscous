import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Alternate Nostril 3" detail="Nothing to force." />;
}