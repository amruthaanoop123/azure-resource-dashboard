const appSelect = document.getElementById("appSelect");

let cpuChart;
let memoryChart;

// Load default app
loadData("data.json");

// Dropdown change
appSelect.addEventListener("change", () => {
    loadData(appSelect.value);
});

function loadData(fileName) {

    fetch(fileName)
    .then(response => response.json())
    .then(data => {

        // CLEAR OLD TABLES
        document.querySelector("#resourceTable tbody").innerHTML = "";
        document.querySelector("#recommendationTable tbody").innerHTML = "";

        const metrics = data.metrics;
        const tableBody = document.querySelector("#resourceTable tbody");

        // ARRAYS FOR CHARTS
        let resourceNames = [];
        let cpuValues = [];
        let memoryValues = [];

        let totalResources = 0;
        let underutilizedCount = 0;
        let totalSavings = data.summary?.monthlySavings || 0;
        let annualSavings = totalSavings * 12;

        // LOOP THROUGH METRICS
        for (let resource in metrics) {

            if (typeof metrics[resource] !== "object" || Array.isArray(metrics[resource])) {
                continue;
            }

            let cpu = metrics[resource].cpu_avg ?? "-";
            let mem = metrics[resource].mem_avg ?? "-";

            // STORE FOR CHARTS
            resourceNames.push(resource);
            cpuValues.push(cpu !== "-" ? cpu : 0);
            memoryValues.push(mem !== "-" ? mem : 0);

            // STATUS
            let status = "";

            if (cpu !== "-") {
                if (cpu < 15) status = "Underutilized";
                else if (cpu < 30) status = "Moderate";
                else status = "Healthy";
            }

            // COLORS
            let cpuClass = "";

            if (cpu !== "-") {
                if (cpu < 15) cpuClass = "low";
                else if (cpu < 30) cpuClass = "medium";
                else cpuClass = "high";
            }

            let memClass = "";

            if (mem !== "-") {
                if (mem < 30) memClass = "low";
                else if (mem < 50) memClass = "medium";
                else memClass = "high";
            }

            totalResources++;

            if (status === "Underutilized") {
                underutilizedCount++;
            }

            // TABLE ROW
            let row = `
                <tr>
                    <td>${resource}</td>
                    <td class="${cpuClass}">${cpu}</td>
                    <td class="${memClass}">${mem}</td>
                    <td>${status}</td>
                </tr>
            `;

            tableBody.innerHTML += row;
            document.getElementById("searchInput")
.addEventListener("keyup", function () {

    let value =
    this.value.toLowerCase();

    let rows =
    document.querySelectorAll(
        "#resourceTable tbody tr"
    );

    rows.forEach(row => {

        let text =
        row.innerText.toLowerCase();

        row.style.display =
        text.includes(value)
        ? ""
        : "none";
    });
});
        }

        // SUMMARY
        document.getElementById("total").innerText = totalResources;
        document.getElementById("underutilized").innerText = underutilizedCount;
        document.getElementById("savings").innerText = totalSavings;
        document.getElementById("annualSavings").innerText = annualSavings;

        // RECOMMENDATIONS
        const recTable = document.querySelector("#recommendationTable tbody");

        const recommendations =
            data.reDYDmendations ||
            data.reADSmendations ||
            data.recommendations ||
            [];

        if (recommendations.length > 0) {

            recommendations.forEach(rec => {

                let row = `
                    <tr>
                        <td>${rec.resource}</td>
                        <td>${rec.action}</td>
                        <td>${rec.savings_monthly}</td>
                    </tr>
                `;

                recTable.innerHTML += row;
            });

        } else {

            recTable.innerHTML =
                "<tr><td colspan='3'>No recommendations found</td></tr>";
        }

        // DESTROY OLD CHARTS
        if (cpuChart) {
            cpuChart.destroy();
        }

        if (memoryChart) {
            memoryChart.destroy();
        }

        // CPU CHART
        cpuChart = new Chart(document.getElementById("cpuChart"), {
            type: "bar",
            data: {
                labels: resourceNames,
                datasets: [{
                    label: "CPU Usage %",
                    data: cpuValues
                }]
            }
        });

        // MEMORY CHART
        memoryChart = new Chart(document.getElementById("memoryChart"), {
            type: "bar",
            data: {
                labels: resourceNames,
                datasets: [{
                    label: "Memory Usage %",
                    data: memoryValues
                }]
            }
        });

    })
    .catch(error => console.error("Error loading JSON:", error));
}