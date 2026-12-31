import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Express 4" detail="Start with one mark." />;
}