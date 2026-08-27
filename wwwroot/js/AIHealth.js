let siteNetworktPieChart = null;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    // Initialize DataTable only once
    aiHealthOnlineTable = $('#AIHealthOnlineTable').DataTable({
        // Put your DataTable options here
    });

    loadAIHealthData();
   // loadAIHealthOnlineData();

});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadAIHealthData();
    loadAIHealthOnlineData();

});

function loadAIHealthData() {

    $.ajax({
        url: '/AIHealth/GetAIDeviceCountData',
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

            $("#deviceonline").text(res.deviceonline);
            $("#deviceoffline").text(res.deviceoffline);
        }
    });
}

function loadAIHealthOnlineData() {
    let table = $('#AIHealthOnlineTable').DataTable();
    $.ajax({
        url: '/AIHealth/GetAIHealthOnlineDeviceData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data:
        {
            clientCode: $("#clientDropdown").val()
        },

        headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        },

        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
            table.clear().draw();
            table.search('').draw();
        },

        success: function (response) {

            tableData = response; // Save for Excel export

            console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }


            //let rows = response.map(function (item)  {

                //// Get AI Status
                //let aiStatus = item.aistatus || "";
                //aiStatus = aiStatus.trim();

                //// Status Image
                //let statusHtml = "";

                //let aiStatus = (item.aistatus || "").trim();

                //let statusHtml = "";

                //let status = aiStatus.toUpperCase();

                //// NORMAL
                //if (aiStatus.toUpperCase() === "NORMAL")
                //{ statusHtml = '<img src="/image/Green.png" ' + 'alt="Normal" ' + 'title="Normal" ' + 'style="width:20px;height:20px;" />'; }

                //// WARNING
                //else if (aiStatus.toUpperCase() === "WARNING")
                //{statusHtml ='<img src="/image/Green.png" ' + 'alt="Warning" ' + 'title="Warning" ' + 'style="width:20px;height:20px;" />';}

                //// OTHER STATUS
                //else { statusHtml = '<span class="status-badge status-gray">' + (aiStatus || "N/A") + '</span>'; }

                // NORMAL
                //if (status === "NORMAL")
                //{

                //    statusHtml = `<span class="ai-status-icon normal" title="Normal" aria-label="Normal"> ● </span>`;

                //}

                //// WARNING
                //else if (status === "WARNING") {statusHtml = ` <span class="ai-status-icon warning" title="Warning" aria-label="Warning"> ● </span>`;}

                //// OTHER
                //else {statusHtml = `<span class="status-badge status-gray"> ${aiStatus || "N/A"} </span>`;}

            let rows = response.map(item => {

                let aiStatus = (item.aistatus || "").trim();
                let statusHtml = "";

                if (aiStatus.toUpperCase() === "NORMAL") {

                    statusHtml = `
            <span class="ai-status-dot ai-status-green"
                  title="Normal"></span>
        `;

                }
                else if (aiStatus.toUpperCase() === "WARNING") {

                    statusHtml = `
            <span class="ai-status-dot ai-status-red"
                  title="Warning"></span>
        `;

                }
                else {

                    statusHtml = `
            <span class="ai-status-dot ai-status-red"
                  title="${aiStatus || "N/A"}"></span>
        `;
                }

                return [
                    item.srno,
                    item.location,
                    item.deviceip,
                    statusHtml,
                    aiStatus,
                    item.lastc,
                    item.adip,
                    item.cdip,
                    item.bcode,
                    item.state,
                    item.zone,
                    item.atmid
                ];
            });



            table.clear();
            table.rows.add(rows);
            table.draw(false);
        },

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}








