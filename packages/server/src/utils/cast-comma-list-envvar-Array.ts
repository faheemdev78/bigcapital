export const castCommaListEnvVarToArray = (envVar: string): Array<string> => {
  if (!envVar) return [];

  return envVar
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
};
