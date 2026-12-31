import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Cue" detail="Small, done today." />;
}