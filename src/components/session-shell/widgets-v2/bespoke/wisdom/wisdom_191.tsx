import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom191Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Way 5" detail="Read it twice." />;
}