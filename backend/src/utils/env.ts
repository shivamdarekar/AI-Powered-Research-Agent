export function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

export function getOptionalEnv(name: string, fallback = ""): string {
  return process.env[name] ?? fallback;
}

export function getPort(fallback = 4000): number {
  const rawPort = process.env.PORT;

  if (!rawPort) {
    return fallback;
  }

  const port = Number(rawPort);
  return Number.isFinite(port) && port > 0 ? port : fallback;
}
