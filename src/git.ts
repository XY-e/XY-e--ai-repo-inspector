import { execFileSync } from "node:child_process";
import type { ChangedFile } from "./types.js";


function git(
  repositoryPath: string,
  args: string[],
): string {

  return execFileSync(
    "git",
    args,
    {
      cwd: repositoryPath,
      encoding: "utf8",
    },
  ).trim();

}


function getDefaultBranch(
  repositoryPath: string,
): string {

  try {

    const branch = git(
      repositoryPath,
      [
        "symbolic-ref",
        "--short",
        "refs/remotes/origin/HEAD",
      ],
    );

    return branch.replace(
      "origin/",
      "",
    );

  } catch {

    return "main";

  }

}


export function changedFiles(
  repositoryPath: string,
  baseRef?: string,
): ChangedFile[] {

  const base =
    baseRef ??
    getDefaultBranch(repositoryPath);


  try {

    const output = git(
      repositoryPath,
      [
        "diff",
        "--name-status",
        `${base}...HEAD`,
      ],
    );


    return output
      .split("\n")
      .filter(Boolean)
      .map((line) => {

        const [
          code,
          ...pathParts
        ] = line.split("\t");


        const status =
          code === "A"
            ? "added"
            : code === "D"
              ? "deleted"
              : "modified";


        return {
          path: pathParts.join("\t"),
          status,
        };

      });


  } catch (error) {

    throw new Error(
      `Unable to inspect git changes: ${
        error instanceof Error
          ? error.message
          : "unknown error"
      }`,
    );

  }

}