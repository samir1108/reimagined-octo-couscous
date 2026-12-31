import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration191Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gather 5" detail="One line to keep." />;
}