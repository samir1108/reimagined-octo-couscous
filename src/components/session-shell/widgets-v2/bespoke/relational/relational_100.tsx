import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Relational100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Connection" detail="Say it with care." />;
}