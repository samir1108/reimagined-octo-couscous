import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pattern" detail="Start with one mark." />;
}