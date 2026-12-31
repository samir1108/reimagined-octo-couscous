import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala 4" detail="Start with one mark." />;
}