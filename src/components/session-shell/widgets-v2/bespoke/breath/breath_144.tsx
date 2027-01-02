import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coherent 3" detail="Notice the next breath." />;
}