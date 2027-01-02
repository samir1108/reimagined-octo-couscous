import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta113Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Structure" detail="How should this sit?" />;
}