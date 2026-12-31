import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self 3" detail="What is true before the story?" />;
}