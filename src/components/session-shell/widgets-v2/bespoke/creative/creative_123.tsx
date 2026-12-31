import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala 2" detail="Play without a goal." />;
}