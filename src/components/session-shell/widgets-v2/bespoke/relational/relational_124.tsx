import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational124Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Repair 2" detail="Say it with care." />;
}