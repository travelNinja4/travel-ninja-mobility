import { handleSessionRequest } from "@/utils/webSession";

export const POST = (request: Request, { action }: Record<string, string>) =>
  handleSessionRequest(request, action);
