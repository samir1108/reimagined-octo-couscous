import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Kindness 2" detail="Speak for yourself." />;
}