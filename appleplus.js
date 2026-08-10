// ApplePlus v0.1.0
// Apple service monitor for Shadowrocket

const $ = {
  done: (body) => {
    try {
      const data = typeof body === "string" ? JSON.parse(body) : body;

      console.log(
        "[ApplePlus] Response:",
        JSON.stringify({
          type: typeof data,
          keys: data && typeof data === "object"
            ? Object.keys(data).slice(0, 30)
            : []
        })
      );
    } catch (e) {
      console.log("[ApplePlus] Non-JSON response");
    }

    return body;
  }
};

(async () => {
  try {
    if (typeof $response !== "undefined" && $response.body) {
      $response.body = $.done($response.body);
    }
  } catch (e) {
    console.log("[ApplePlus] Error:", String(e));
  }

  $done($response);
})();
