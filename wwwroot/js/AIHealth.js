let onlineTable = null;
let offlineTable = null;
let tableData = [];

$(document).ready(function () {

    onlineTable = $('#AIHealthOnlineTable').DataTable();
    offlineTable = $('#AIHealthOfflineTable').DataTable();

    loadAIHealthData();
    loadAIHealthOnlineData();
    loadAIHealthOfflineData();
});

$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());
    loadAIHealthData();
    loadAIHealthOnlineData();
    loadAIHealthOfflineData();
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
    let table = onlineTable;

    if (!table) {
        console.error("Online DataTable is not initialized.");
        return;
    }

    $.ajax({
        url: '/AIHealth/GetAIHealthOnlineDeviceData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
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

            tableData = response;

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            // Convert response into DataTable rows
            let rows = response.map(function (item) {
                let aiStatus = (item.aistatus || "").trim().toUpperCase();
                let statusHtml = "";
                if (aiStatus === "NORMAL" || aiStatus === "WARNING") {
                    // Green dot
                    statusHtml = `<span class="ai-status-dot ai-status-green"></span>`;
                } else {
                    // Red dot
                    statusHtml = ` <span class="ai-status-dot ai-status-red"></span>`;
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

        error: function (xhr, status, error) {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelOnlineBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {
        if (value === null || value === undefined) {
            return "";
        }
        const str = String(value);
        const trimmed = str.trimStart();

        if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
            return "'" + str;
        }

        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "Sr. No": sanitizeExcelValue(item.srno),
            "Site name": sanitizeExcelValue(item.location),
            "Device IP": sanitizeExcelValue(item.deviceip),
            "Last Communication": sanitizeExcelValue(item.lastc),
            "Alternate DVRIP": sanitizeExcelValue(item.adip),
            "Current DVRIP": sanitizeExcelValue(item.cdip),
            "Branch Code": sanitizeExcelValue(item.bcode),
            "State": sanitizeExcelValue(item.state),
            "Zone": sanitizeExcelValue(item.zone),
            "ATM ID": sanitizeExcelValue(item.atmid)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Device Online Data");

        XLSX.writeFile(workbook, `DeviceOnlineData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});


function loadAIHealthOfflineData() {

    let table = offlineTable;
    if (!table) {
        console.error("Offline DataTable is not initialized.");
        return;
    }

    $.ajax({
        url: '/AIHealth/GetAIHealthOfflineDeviceData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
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
            tableData = response;

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => {
                let aiStatus = (item.aistatus || "").trim();
                // OFFLINE: // NORMAL, WARNING, N/A and any other status = RED
                let statusHtml = `<span class="ai-status-dot ai-status-red" title="${aiStatus || "N/A"}" aria-label="${aiStatus || "N/A"}"></span> `;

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
        error: function (xhr, status, error) {
            alert("Error loading data");
        },
        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

$("#excelOfflineBtn").click(function () {
    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();

        if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
            return "'" + str;
        }

        return str;
    }

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "Sr. No": sanitizeExcelValue(item.srno),
            "Site name": sanitizeExcelValue(item.location),
            "Device IP": sanitizeExcelValue(item.deviceip),
            "Last Communication": sanitizeExcelValue(item.lastc),
            "Alternate DVRIP": sanitizeExcelValue(item.adip),
            "Current DVRIP": sanitizeExcelValue(item.cdip),
            "Branch Code": sanitizeExcelValue(item.bcode),
            "State": sanitizeExcelValue(item.state),
            "Zone": sanitizeExcelValue(item.zone),
            "ATM ID": sanitizeExcelValue(item.atmid)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Device Offline Data");

        XLSX.writeFile(workbook, `DeviceOfflineData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});