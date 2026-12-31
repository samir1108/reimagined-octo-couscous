import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intention 2" detail="Keep the promise." />;
}