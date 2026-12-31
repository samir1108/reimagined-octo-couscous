import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mandala" detail="Start with one mark." />;
}