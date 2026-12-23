export const NODE_ENVS = { DEVELOPMENT: "development", PRODUCTION: "production" } as const;
export type NodeEnv = (typeof NODE_ENVS)[keyof typeof NODE_ENVS];
