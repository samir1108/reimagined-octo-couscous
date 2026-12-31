import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Compose 3" detail="Start with one mark." />;
}