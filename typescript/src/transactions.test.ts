import SumUp from "@sumup/sdk";
import { executeTool } from "./common/execute";
import {
  getTransactionV2_1,
  listTransactionsV2_1,
} from "./common/transactions/tools";

describe("transaction entry modes", () => {
  test("sends legacy and current filters using the API's entry modes", async () => {
    const fetch = rs
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ items: [], links: [] }));

    try {
      const input = listTransactionsV2_1.parameters.parse({
        merchantCode: "merchant-123",
        entry_modes: ["APPLE_PAY", "N/A", "contactless"],
      });
      await executeTool(listTransactionsV2_1, new SumUp(), input);

      expect(fetch).toHaveBeenCalledTimes(1);
      const [request] = fetch.mock.calls[0];
      const url = new URL(request instanceof Request ? request.url : request);
      expect(url.searchParams.getAll("entry_modes[]")).toEqual([
        "apple pay",
        "na",
        "contactless",
      ]);
    } finally {
      fetch.mockRestore();
    }
  });

  test.each(["APPLE_PAY", "apple pay"])(
    "preserves %s in transaction details",
    (entry_mode) => {
      expect(getTransactionV2_1.result.parse({ entry_mode })).toEqual({
        entry_mode,
      });
    },
  );
});
