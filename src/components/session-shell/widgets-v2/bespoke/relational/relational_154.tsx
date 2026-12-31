import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Holding 3" detail="Say it with care." />;
}