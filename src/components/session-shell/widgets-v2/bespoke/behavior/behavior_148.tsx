import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Practice 3" detail="Small, done today." />;
}