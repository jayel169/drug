document.getElementById("drugForm").addEventListener("submit", function(e) {
        e.preventDefault();

        const drugName = document.getElementById("drugInput").value.trim().toUpperCase(); // Uppercase for better matching
        if (!drugName) return;

        const statusDiv = document.getElementById("status");
        const displayDiv = document.getElementById("display");
        const searchBtn = document.querySelector(".search-btn");

        statusDiv.innerHTML = '<p class="loading">Searching FDA database for "' + drugName + '"...</p>';
        displayDiv.innerHTML = "";
        searchBtn.disabled = true;

        // Search BOTH brand_name and generic_name
        const url = `https://api.fda.gov/drug/label.json?search=(openfda.brand_name:"${drugName}"+OR+openfda.generic_name:"${drugName}")&limit=5`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Network error: " + response.status);
                }
                return response.json();
            })
            .then(data => {
                statusDiv.innerHTML = "";

                if (!data.results || data.results.length === 0) {
                    displayDiv.innerHTML = '<p class="no-results">No drugs found for "' + drugName + '". Try a common brand (e.g., Tylenol, Advil) or generic name.</p>';
                    return;
                }

                // Add a header if many potential results
                if (data.meta.results.total > 5) {
                    displayDiv.innerHTML = `<p style="text-align:center; color:#7f8c8d; font-style:italic;">Showing top 5 of ${data.meta.results.total} matching products</p>`;
                }

                data.results.forEach(drug => {
                    const card = document.createElement("div");
                    card.className = "drug-card";

                    const brandName = (drug.openfda?.brand_name?.[0] || "Unknown Brand");
                    const genericName = (drug.openfda?.generic_name?.[0] || "Unknown Generic");
                    const purpose = (drug.purpose?.[0] || "No purpose listed");
                    const indications = (drug.indications_and_usage?.[0] || "No indications listed");
                    const warnings = (drug.warnings?.[0] || "No warnings listed").substring(0, 400) + (drug.warnings?.[0]?.length > 400 ? "..." : "");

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
                statusDiv.innerHTML = `<p class="error">❌ Error: ${error.message || error}</p>`;
                console.error(error);
            })
            .finally(() => {
                searchBtn.disabled = false;
            });
    });
