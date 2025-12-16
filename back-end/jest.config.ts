import type { Config } from "jest";

const baseConfig: Config = {
  moduleFileExtensions: ["js", "json", "ts"],
  transform: {
    "^.+\\.(t|j)s$": "ts-jest",
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  transformIgnorePatterns: [
    "node_modules/(?!(@faker-js)/)",
  ],
  rootDir: "./",
  testEnvironment: "node",
};

const e2eConfig: Config = {
  ...baseConfig,
  testRegex: ".e2e-test.ts$",
};

const loadTestConfig: Config = {
  ...baseConfig,
  testRegex: ".load-test.ts$",
};

const unitTestConfig: Config = {
  ...baseConfig,
  testRegex: ".*\\.test\\.ts$",
  testPathIgnorePatterns: ["./test/e2e", "./test/load"],
  collectCoverageFrom: ["**/*.(t|j)s"],
  coverageDirectory: "../coverage",
};

const config: Config = {
  projects: [
    {
      displayName: "e2e",
      ...e2eConfig,
    },
    {
      displayName: "load",
      ...loadTestConfig,
    },
    {
      displayName: "not-e2e",
      ...unitTestConfig,
    },
  ],
};

export default config;
