import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Cue 3" detail="Keep the promise." />;
}