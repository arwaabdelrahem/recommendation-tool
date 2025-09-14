document.addEventListener("DOMContentLoaded", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    try {
      let currentUrl = tabs[0].url;
      let employeeId = currentUrl.split("profile/")[1].split("/")[0];

      let newUrl = `https://linkawy360.linkdev.com/api/Employee/${employeeId}`;
      // Fetch employee data
      let response = await fetch(newUrl);
      let data = await response.json();
      // Open in new tab
      chrome.storage.local.set({ employee: data }, () => {
        // console.log("Employee data saved:", data);
        // chrome.tabs.create({ url: `http://localhost:3000` });
      });

      chrome.storage.local.get("employee", async ({ employee }) => {
        console.log("Employee Data from Storage:", employee);
        localStorage.setItem("employeeJSON", JSON.stringify(employee));

        if (employee) {
          fetch("http://localhost:3000/recommend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(employee), // full employee object
          })
            .then(() => {
              chrome.tabs?.create({
                url: `http://localhost:3000/`,
              });
            })
            .catch((error) => {
              console.log("🚀 ~ error fetch recommend:", error);
            });
        }
      });
    } catch (error) {
      console.log("🚀 ~ error ~ popup.js:", error);
    }
  });
});
