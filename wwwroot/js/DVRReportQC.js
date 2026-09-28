let table;
let ClientName;

$(document).ready(function () {

    LoadPanelStatusClientSite();
    LoadDvrReport();

});


function LoadPanelStatusClientSite() {

    $.ajax({
        url: '/DashboardQC/getStatusClient_siteQc_MultiDVR?t=' + new Date().getTime(),
        async: false,
        type: "GET",
        contentType: "application/json; charset=utf-8",
        data: {
            Client_site: 'QC',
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


function LoadDvrReport() {

    let table = $('#tblDVRData').DataTable();
    $.ajax({
        url: '/DVRReportQC/LoadDvrReportQc_MultiDVR?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            Client_site: 'QC'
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

                return [
                    item.srno || "",
                    item.clientsite || "",
                    item.location || "",
                    item.dvrip || "",
                    item.dvrstatus,
                    item.panelstatus,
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

    // ==========================================
    // Excel Formula Injection Protection
    // ==========================================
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

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr.No.": sanitizeExcelValue(item.srno),
                "Client": sanitizeExcelValue(item.clientname),
                "Site Name": sanitizeExcelValue(item.location),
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

        // ==========================================
        // Force all worksheet cells to String
        // ==========================================

        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "DVR Report QC");

        XLSX.writeFile(workbook, `DVRReportQC_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});