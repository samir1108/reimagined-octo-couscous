import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala 6" detail="Let the hand lead." />;
}