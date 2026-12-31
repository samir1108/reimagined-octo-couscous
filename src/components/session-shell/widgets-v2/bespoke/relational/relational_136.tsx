import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Care 2" detail="Say it with care." />;
}