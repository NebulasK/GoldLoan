let siteNetworktPieChart = null;

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
        loadSiteOnOfflineTable();
    }

    var currentMonth = new Date().getMonth() + 1;

    $("#monthDropdown").val(currentMonth);

    loadDVRHealthDashboard();
    loadSiteNetwork();
    loadSiteNetworkPieChart();
    loadSiteOnOfflineTable();

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadDVRHealthDashboard();
    loadSiteNetwork();
    loadSiteNetworkPieChart();
    loadSiteOnOfflineTable();

});

$("#monthDropdown, #yearDropdown, #clientDropdown").change(function () {
    loadSiteNetwork();
    loadSiteOnOfflineTable();
});
function loadDVRHealthDashboard() {

    $.ajax({
        url: '/DVRHealth/GetDVRHealthCountData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            $("#totalSites").text(res.totalSites);
            $("#dvrOnline").text(res.dvrOnline);
            $("#dvrOffline").text(res.dvrOffline);
            $("#cameraOnline").text(res.cameraOnline);
            $("#cameraOffline").text(res.cameraOffline);
            $("#hddFail").text(res.hddFail);
            $("#dvrTimeNoSYNC").text(res.dvrTimeNotSYNC);
        }
    });
}

function loadSiteNetwork() {

    var month = $("#monthDropdown").val();
    var year = $("#yearDropdown").val();
    var client = $("#clientDropdown").val();

    $.ajax({
        url: '/DVRHealth/GetSiteNetworkStatus',
        type: 'GET',
        data: {
            month: month,
            year: year,
            clientName: client
        },
        success: function (data) {

            var html = "";

            $.each(data, function (i, x) {

                var color = x.onlinePerc >= 75 ? "#22c55e" : "#ef4444";

                html += `
                <div style="display:flex; align-items:center; margin-bottom:12px; font-family:Consolas;">

                    <!-- COLUMN 1: SITE NAME -->
                    <div style="width:530px; display:flex; align-items:center; gap:8px; color:#e5e7eb;">
                        <span style="color:${color};">●</span>
                        <span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            ${x.siteName}
                        </span>
                    </div>

                    <!-- COLUMN 2: BAR (FIXED POSITION) -->
                    <div style="width:500px; background:rgba(255,255,255,0.08); height:6px; border-radius:10px; overflow:hidden; margin-right:10px;">
                        <div style="width:${x.onlinePerc}%; height:100%; background:${color};"></div>
                    </div>

                    <!-- COLUMN 3: PERCENT -->
                    <div style="width:60px; text-align:right; color:${color}; font-weight:bold;">
                        ${parseFloat(x.onlinePerc).toFixed(0)}%
                    </div>

                </div>`;
            });

            $("#siteNetworkContainer").html(html);
        }
    });
}

function loadSiteNetworkPieChart() {

    $.ajax({
        url: '/DVRHealth/GetSiteNetworkChart',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },
        data: {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {

            // DESTROY OLD CHART
            if (siteNetworktPieChart !== null) siteNetworktPieChart.destroy();

            // Alert CHART
            siteNetworktPieChart = new Chart(document.getElementById('siteNetworktPieChart'), {
                type: 'doughnut',
                data: {
                    labels: res.panel.map(x => x.status),
                    datasets: [{
                        data: res.panel.map(x => x.value),
                        backgroundColor: ['#22c55e', '#ef4444']
                    }]
                },
                options: {
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#fff'
                            }
                        }
                    }
                }
            });
        }
    });
}

function loadSiteOnOfflineTable() {

    $.ajax({
        url: '/DVRHealth/GetSiteOnOfflineTable',
        type: 'GET',
        data: {
            month: $("#monthDropdown").val(),
            year: $("#yearDropdown").val(),
            clientCode: $("#clientDropdown").val()
        },
        success: function (response) {

            let tbody = $("#siteOnOffTableBody");
            tbody.empty();

            const cols = [
                "One", "Two", "Three", "Four", "Five", "Six", "Seven",
                "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
                "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen",
                "Nineteen", "Twenty", "TwentyOne", "TwentyTwo",
                "TwentyThree", "TwentyFour", "TwentyFive", "TwentySix",
                "TwentySeven", "TwentyEight", "TwentyNine", "Thirty", "ThirtyOne"
            ];

            $.each(response, function (i, item) {

                let row = `
                    <tr>
                        <td style="font-weight:700;color:#fff;white-space:nowrap;">
                            ${item.PanelStatus}
                        </td>`;

                $.each(cols, function (j, col) {

                    let value = item[col];

                    if (value == null)
                        value = "-";

                    // =========================
                    // ONLINE ROW
                    // =========================
                    if (item.PanelStatus === "ONLINE") {

                        row += `
                        <td class="text-center">
                            <span style="
                                display:inline-block;
                                min-width:38px;
                                padding:3px 8px;
                                border-radius:6px;
                                background:rgba(34,197,94,.10);
                                border:1px solid rgba(34,197,94,.35);
                                color:#ffffff;
                                font-weight:700;">
                                ${value}
                            </span>
                        </td>`;
                    }

                    // =========================
                    // OFFLINE ROW
                    // =========================
                    else if (item.PanelStatus === "OFFLINE") {

                        row += `
                        <td class="text-center">
                            <span style="
                                display:inline-block;
                                min-width:38px;
                                padding:3px 8px;
                                border-radius:6px;
                                background:rgba(239,68,68,.10);
                                border:1px solid rgba(239,68,68,.35);
                                color:#ffffff;
                                font-weight:700;">
                                ${value}
                            </span>
                        </td>`;
                    }

                    // =========================
                    // STATUS (%) ROW
                    // =========================
                    else {

                        row += `
                                <td class="text-center">
                                    <span style="
                                        color:#ffffff;
                                        font-weight:700;">
                                        ${value}
                                    </span>
                                </td>`;
                    }

                });

                row += "</tr>";

                tbody.append(row);

            });

        },
        error: function () {
            console.log("Error loading Site Online/Offline table.");
        }
    });

}


$("#dvrOnlineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});

$("#dvrOfflineMoreInfo").click(function (e) {

    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/Dashboard/DVRMoreInfo?t=" + new Date().getTime();

});


$("#cameraOnlineMoreInfo").click(function (e)
{
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "1");

    window.location.href = "/DVRHealth/CameraMoreInfo?t=" + new Date().getTime();

});


$("#cameraOfflineMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "0");

    window.location.href = "/DVRHealth/CameraMoreInfo?t=" + new Date().getTime();

});

$("#hddFailMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "2");

    window.location.href = "/DVRHealth/HDDFailMoreInfo?t=" + new Date().getTime();

});



$("#DVRTimeNotSYNCMoreInfo").click(function (e) {
    e.preventDefault();

    sessionStorage.removeItem("MoreInfoClientName");
    sessionStorage.removeItem("MoreInfoStatus");

    sessionStorage.setItem("MoreInfoClientName", $("#clientDropdown").val());
    sessionStorage.setItem("MoreInfoStatus", "4");

    window.location.href = "/DVRHealth/DVRTimeNotSYNCMoreInfo?t=" + new Date().getTime();

});








