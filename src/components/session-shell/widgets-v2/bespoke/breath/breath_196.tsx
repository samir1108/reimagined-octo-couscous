import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm 5" detail="Nothing to force." />;
}