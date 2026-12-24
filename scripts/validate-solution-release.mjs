import { appendFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { parse } from "yaml";

const compareVersions = (left, right) =>
    left.localeCompare(right, "en", { numeric: true }),
  createSolutionOutput = (solutionUniqueName, version) => ({
    filename: `${solutionUniqueName}_${version.replaceAll(".", "_")}`,
    name: solutionUniqueName,
    tag: `${solutionUniqueName}-${version}`,
    version,
  }),
  getHighestReleaseVersion = (solutionUniqueName, releaseTags) => {
    const versionPattern = new RegExp(
      `^${solutionUniqueName}(?:-(?<current>\\d+\\.\\d+\\.\\d+\\.0)|_(?<legacy>\\d+_\\d+_\\d+_0))$`,
      "u",
    );

    return (
      releaseTags
        .split(/\r?\n/u)
        .map((releaseTag) => {
          const match = releaseTag.match(versionPattern);

          return (
            match?.groups.current ?? match?.groups.legacy?.replaceAll("_", ".")
          );
        })
        .filter(Boolean)
        .sort(compareVersions)
        .pop() ?? ""
    );
  },
  getSolutionMetadata = (solutionUniqueName) => {
    const manifest = parse(
      readFileSync(
        join(
          "solutions",
          solutionUniqueName,
          "solutions",
          solutionUniqueName,
          "solution.yml",
        ),
        "utf8",
      ),
    ).ImportExportXml.SolutionManifest;

    if (
      manifest.UniqueName !== solutionUniqueName ||
      !/^\d+\.\d+\.\d+\.0$/u.test(manifest.Version)
    ) {
      throw new Error(`Expected ${solutionUniqueName} with version X.Y.Z.0.`);
    }

    if (
      execFileSync(
        "git",
        ["tag", "--list", `${solutionUniqueName}-${manifest.Version}`],
        { encoding: "utf8" },
      ).trim()
    ) {
      throw new Error(
        `Tag ${solutionUniqueName}-${manifest.Version} already exists.`,
      );
    }

    return createSolutionOutput(solutionUniqueName, manifest.Version);
  },
  readStandardInput = async () => {
    const chunks = [];

    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks).toString("utf8");
  },
  validateReleaseVersion = (solution, highestReleaseVersion) => {
    if (
      highestReleaseVersion &&
      // The comparator follows the standard negative/zero/positive convention.
      // eslint-disable-next-line no-magic-numbers
      compareVersions(solution.version, highestReleaseVersion) <= 0
    ) {
      throw new Error(
        `Version ${solution.version} must be higher than the highest ${solution.name} release (${highestReleaseVersion}).`,
      );
    }
    return solution;
  },
  writeWorkflowOutputs = (solution) => {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `name=${solution.name}\nfilename=${solution.filename}\ntag=${solution.tag}\nversion=${solution.version}\n`,
    );
  };

{
  const workflowRelease = async () => {
    const [, , solutionUniqueName] = process.argv;

    if (!solutionUniqueName || !/^[A-Za-z0-9_-]+$/u.test(solutionUniqueName)) {
      throw new Error("Provide a valid solution unique name.");
    }

    return writeWorkflowOutputs(
      validateReleaseVersion(
        getSolutionMetadata(solutionUniqueName),
        getHighestReleaseVersion(solutionUniqueName, await readStandardInput()),
      ),
    );
  };

  await workflowRelease();
}
