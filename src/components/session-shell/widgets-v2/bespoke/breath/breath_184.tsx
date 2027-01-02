import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath184Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coherent 5" detail="Nothing to force." />;
}