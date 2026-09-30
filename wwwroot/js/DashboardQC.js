let table;
let ClientName;

$(document).ready(function () {
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#ddlClient").val(savedClient);
    }
    LoadPanelStatusClientSite($("#ddlClient").val(), $('#cmbStatus').val());
    LoadDvrReport($("#ddlClient").val(), $('#cmbStatus').val());
});

$('#ddlClient').change(function () {
    LoadPanelStatusClientSite($("#ddlClient").val(), $('#cmbStatus').val());
    LoadDvrReport($("#ddlClient").val(), $('#cmbStatus').val());
});

$('#cmbStatus').change(function () {
    LoadPanelStatusClientSite($("#ddlClient").val(), $('#cmbStatus').val());
    LoadDvrReport($("#ddlClient").val(), $('#cmbStatus').val());
});

function LoadPanelStatusClientSite(ClientSite, status) {

    $.ajax({
        url: '/DashboardQC/getStatusClient_siteQc_MultiDVR?t=' + new Date().getTime(),
        async: false,
        type: "GET",
        contentType: "application/json; charset=utf-8",
        data: {
            Client_site: ClientSite,
        },
        dataType: "json",
        cache: false,
        success: function (response) {

            var aryData = response.split("|");

            $('#DVROffline').text('0');
            $('#DVROnline').text('0');
            $('#PanelInActive').text('0');
            $('#PanelActive').text('0');

            var dvrOffline = aryData[0] || "0";
            var dvrOnline = aryData[1] || "0";
            var panelInactive = aryData[2] || "0";
            var panelActive = aryData[3] || "0";

            $('#DVROffline').text(dvrOffline);
            $('#DVROnline').text(dvrOnline);
            $('#PanelInActive').text(panelInactive);
            $('#PanelActive').text(panelActive);
        }
    });
}


function LoadDvrReport(ClientSite, Status) {

    let table = $('#tblDVRData').DataTable();
    $.ajax({
        url: '/DashboardQC/LoadDvrReport_ForQCDashboard_MultiDVR?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            Client_site: ClientSite,
            Status: Status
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

            // ==========================================
            // NO DATA
            // ==========================================

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            // ==========================================
            // CREATE TABLE ROWS
            // ==========================================

            let rows = response.map(function (item) {

                // DVR Icon
                const dvrIcon =
                    item.DVRStatus === 'DVR LOGIN SUCCESSFULL'
                        ? '<i class="bi bi-circle-fill text-success" title="DVR Online"></i>'
                        : '<i class="bi bi-circle-fill text-danger" title="DVR Offline"></i>';

                // Panel Icon
                const panelIcon =
                    item.Panel_Status === 'ACTIVE'
                        ? '<i class="bi bi-circle-fill text-success" title="Panel Online"></i>'
                        : '<i class="bi bi-circle-fill text-danger" title="Panel Offline"></i>';

                return [
                    item.srno || "",
                    item.clientname || "",
                    item.location || "",
                    item.dvrname || "",
                    item.dvrip || "",
                    dvrIcon,
                    panelIcon,
                    item.hodstatus || "",
                    item.lastloginsucess || "",
                    item.lastpanelsucess || "",
                    item.lastupdate || "",
                    item.alternatedvrip || "",
                    item.currentdvrip || "",
                    item.branchcode || "",
                    item.statename || "",
                    item.zone || ""
                ];
            });

            // ==========================================
            // BIND DATA TO DATATABLE
            // ==========================================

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

// Generate Excel
$("#excelBtn").click(function () {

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

        const excelData = tableData.map(item => {

            // ==========================================
            // DVR ICON
            // ==========================================

            let dvrIcon;

            if (item.dvrstatus === "DVR LOGIN SUCCESSFULL") {
                dvrIcon = "🟢 Online";
            } else {
                dvrIcon = "🔴 Offline";
            }

            // ==========================================
            // PANEL ICON
            // ==========================================

            let panelIcon;

            if (item.panelstatus === "ACTIVE") {
                panelIcon = "🟢 Online";
            } else {
                panelIcon = "🔴 Offline";
            }

            return {
                "Sr.No.": sanitizeExcelValue(item.srno),
                "Client": sanitizeExcelValue(item.clientname),
                "Site Name": sanitizeExcelValue(item.location),
                "DVR Name": sanitizeExcelValue(item.dvrname),
                "DVR IP": sanitizeExcelValue(item.dvrip),
                "DVR Status": sanitizeExcelValue(dvrIcon),
                "Panel Status": sanitizeExcelValue(panelIcon),
                "HDD Status": sanitizeExcelValue(item.hodstatus),
                "Last DVR Communication": sanitizeExcelValue(item.lastloginsucess),
                "Last Panel Communication": sanitizeExcelValue(item.lastpanelsucess),
                "Last Scanned": sanitizeExcelValue(item.lastupdate),
                "Alternate DVRIP": sanitizeExcelValue(item.alternatedvrip),
                "Current DVRIP": sanitizeExcelValue(item.currentdvrip),
                "Branch Code": sanitizeExcelValue(item.branchcode),
                "State": sanitizeExcelValue(item.statename),
                "Zone": sanitizeExcelValue(item.zone)
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "DVR Report");

        XLSX.writeFile(workbook, `DVRReport_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
