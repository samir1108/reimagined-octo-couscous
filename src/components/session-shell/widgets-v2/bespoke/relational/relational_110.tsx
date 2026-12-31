import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Intimacy" detail="Make room for both." />;
}