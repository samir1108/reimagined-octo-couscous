import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Paint" detail="Let the hand lead." />;
}