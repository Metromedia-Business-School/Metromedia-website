import { handleStaffApiRequest, type StaffEnv } from "./staff-handler";

interface WorkerEnv extends StaffEnv {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/staff/")) {
      return handleStaffApiRequest(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
