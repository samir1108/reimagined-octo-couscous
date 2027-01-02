import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coherent 6" detail="Notice the next breath." />;
}