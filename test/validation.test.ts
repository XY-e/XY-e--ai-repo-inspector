import { describe, expect, it } from "vitest";
import { runValidation } from "../src/validation.js";


describe("runValidation", () => {

  it("returns failed status when command fails", async () => {

    const result = await runValidation(
      "node -e \"process.exit(1)\"",
      process.cwd(),
    );


    expect(result.status).toBe("failed");

  });


  it("returns passed status when command succeeds", async () => {

    const result = await runValidation(
      "node -e \"console.log('ok')\"",
      process.cwd(),
    );


    expect(result.status).toBe("passed");
    expect(result.output).toContain("ok");

  });

});