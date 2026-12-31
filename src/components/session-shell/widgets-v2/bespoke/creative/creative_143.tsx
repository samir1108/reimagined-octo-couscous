import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative143Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala 3" detail="Let the hand lead." />;
}