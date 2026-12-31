import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intimacy 3" detail="One honest sentence." />;
}