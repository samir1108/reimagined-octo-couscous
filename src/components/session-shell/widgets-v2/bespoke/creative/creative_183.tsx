import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala 5" detail="Play without a goal." />;
}