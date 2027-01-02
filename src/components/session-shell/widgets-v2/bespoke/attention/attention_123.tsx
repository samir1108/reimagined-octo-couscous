import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness 2" detail="Soften and return." />;
}