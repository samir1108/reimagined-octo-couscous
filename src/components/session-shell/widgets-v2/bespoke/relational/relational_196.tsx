import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Care 5" detail="Say it with care." />;
}