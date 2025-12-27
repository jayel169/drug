document.getElementById("drugForm").addEventListener("submit", function(e) {
            e.preventDefault(); // Stop page reload

            const drugName = document.getElementById("drugInput").value.trim();
            if (!drugName) return;

            const statusDiv = document.getElementById("status");
            const displayDiv = document.getElementById("display");
            const searchBtn = document.querySelector(".search-btn");

            // Reset and show loading
            statusDiv.innerHTML = '<p class="loading">Searching FDA database for "' + drugName + '"...</p>';
            displayDiv.innerHTML = "";
            searchBtn.disabled = true;

            // Build the real FDA API URL
            const url = `https://api.fda.gov/drug/label.json?search=openfda.brand_name:"${drugName}"&limit=10`;

            fetch(url)
                .then(response => {
                    // First: check if the request was successful
                    if (!response.ok) {
                        throw new Error("Network error: " + response.status);
                    }
                    return response.json(); // This returns another Promise!
                })
                .then(data => {
                    // Second: we now have the parsed JSON data
                    statusDiv.innerHTML = "";

                    if (!data.results || data.results.length === 0) {
                        displayDiv.innerHTML = '<p class="no-results">No drugs found with the name "' + drugName + '". Try another spelling or generic name.</p>';
                        return;
                    }

                    // Loop through results and create cards
                    data.results.forEach(drug => {
                        const card = document.createElement("div");
                        card.className = "drug-card";

                        // Safely get values (some drugs might not have all fields)
                        const brandName = (drug.openfda?.brand_name?.[0] || "Unknown Brand");
                        const genericName = (drug.openfda?.generic_name?.[0] || "Unknown Generic");
                        const purpose = (drug.purpose?.[0] || "No purpose listed");
                        const warnings = (drug.warnings?.[0] || "No warnings listed").substring(0, 500) + "...";
                        const indications = (drug.indications_and_usage?.[0] || "No indications listed");

                        card.innerHTML = `
                            <div class="drug-name">${brandName} (${genericName})</div>
                            <div class="section">
                                <div class="section-title">Indications & Usage:</div>
                                <p>${indications}</p>
                            </div>
                            <div class="section">
                                <div class="section-title">Purpose:</div>
                                <p>${purpose}</p>
                            </div>
                            <div class="section">
                                <div class="section-title">Warnings (excerpt):</div>
                                <p>${warnings}</p>
                            </div>
                        `;

                        displayDiv.appendChild(card);
                    });
                })
                .catch(error => {
                    // Catches any error: network, bad response, JSON parse, etc.
                    statusDiv.innerHTML = `<p class="error">❌ Error: ${error.message || error}</p>`;
                    console.error(error);
                })
                .finally(() => {
                    // Always runs: re-enable button
                    searchBtn.disabled = false;
                });
        });