import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath156Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rhythm 3" detail="Notice the next breath." />;
}