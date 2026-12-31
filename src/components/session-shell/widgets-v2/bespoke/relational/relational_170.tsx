import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intimacy 4" detail="Make room for both." />;
}