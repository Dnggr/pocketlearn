"use client";

// The last resort: the layout itself crashed, so none of the site's styles are here.
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: "34rem", margin: "3rem auto", padding: "0 1rem", lineHeight: 1.5 }}>
        <title>Something went wrong | PocketLearn</title>
        <h1>Something went wrong</h1>
        <p>PocketLearn hit a problem. Your progress and code are still saved.</p>
        <button style={{ font: "inherit", padding: "0.6rem 1.2rem" }} onClick={() => location.reload()}>
          Reload the page
        </button>
      </body>
    </html>
  );
}
