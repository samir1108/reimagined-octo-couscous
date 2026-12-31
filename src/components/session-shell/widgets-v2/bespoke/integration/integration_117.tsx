import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Integration117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Whole" detail="The sitting is complete." />;
}