export function registerWebhookRoutes(app: any) {
  app.post("/api/webhooks", () => ({ ok: true }));
}
