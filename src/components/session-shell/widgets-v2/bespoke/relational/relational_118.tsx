import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Honor" detail="Say it with care." />;
}