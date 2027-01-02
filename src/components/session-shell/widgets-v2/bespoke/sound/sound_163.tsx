import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Drone 4" detail="Sound is already here." />;
}