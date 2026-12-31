import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Compose 5" detail="Let the hand lead." />;
}