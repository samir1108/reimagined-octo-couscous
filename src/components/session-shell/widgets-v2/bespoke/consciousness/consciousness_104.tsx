import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Being" detail="Space is already here." />;
}