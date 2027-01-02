import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness 2" detail="Notice the notice." />;
}