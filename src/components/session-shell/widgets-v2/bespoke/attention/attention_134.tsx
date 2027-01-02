import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bare Attention 2" detail="Nothing to force." />;
}