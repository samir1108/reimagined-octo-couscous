import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness 6" detail="Be the looking." />;
}