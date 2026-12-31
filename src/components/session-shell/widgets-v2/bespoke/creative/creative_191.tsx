import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative191Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Design 5" detail="Let the hand lead." />;
}