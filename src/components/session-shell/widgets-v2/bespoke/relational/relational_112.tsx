import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dialogue" detail="Say it with care." />;
}