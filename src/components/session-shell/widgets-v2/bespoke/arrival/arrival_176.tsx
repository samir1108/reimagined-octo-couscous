import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rooting 4" detail="Begin where you are." />;
}