import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dialogue 4" detail="Say it with care." />;
}