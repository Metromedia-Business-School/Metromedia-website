import { handleHealthApiRequest, runHealthAndSyncChecks, type HealthEnv } from "./health-handler";
import { handleStaffApiRequest, handleStorageApiRequest } from "./staff-handler";

export default {
  async fetch(request: Request, env: HealthEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/staff/")) {
      return handleStaffApiRequest(request, env);
    }
    if (url.pathname.startsWith("/api/storage/")) {
      return handleStorageApiRequest(request, env);
    }
    if (
      url.pathname === "/api/cron/heartbeat" ||
      url.pathname === "/api/developer/health-check"
    ) {
      return handleHealthApiRequest(request, env);
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  },

  async scheduled(
    _controller: { scheduledTime: number; cron: string },
    env: HealthEnv
  ): Promise<void> {
    await runHealthAndSyncChecks(env, "cron");
  },
};
