let table;
let ClientName;

$(document).ready(function () {
    loadCard();
    loadTable();
    loadTableOff();
});


// ==========================================
// LOAD DASHBOARD CARDS
// ==========================================
function loadCard() {

    $.ajax({
        url: "/SiteHealthQC/getStatusClient_siteQc_MultiDVR",
        type: "GET",
        data: {
            Client_site: 'QC'
        },
        cache: false,
        success: function (res) {
            if (!res) {
                $("#DVROffline").text("0");
                $("#DVROnline").text("0");
                $("#PanelActive").text("0");
                $("#PanelInActive").text("0");
                return;
            }
            // Example:
            // 2|36|1|36
            var aryData = res.split("|");
            var dvrOffline = aryData[0] || "0";
            var dvrOnline = aryData[1] || "0";
            var panelInactive = aryData[2] || "0";
            var panelActive = aryData[3] || "0";

            $("#DVROffline").text(dvrOffline);
            $("#DVROnline").text(dvrOnline);
            $("#PanelActive").text(panelActive);
            $("#PanelInActive").text(panelInactive);
        },
        error: function (xhr) {
            $("#DVROffline").text("0");
            $("#DVROnline").text("0");
            $("#PanelActive").text("0");
            $("#PanelInActive").text("0");
        }
    });
}

// Load Table
function loadTable() {
    let table = $('#tblDVRData').DataTable();
    $.ajax({
        url: '/SiteHealthQC/LoadDvrDataClient_siteQc_MultiDVR?t=' + new Date().getTime(),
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
            tableData = response || [];

            // No data
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            // ==========================================
            // CREATE TABLE ROWS
            // ==========================================

            let rows = response.map(function (item) {

                // --------------------------------------
                // DVR STATUS ICON
                // --------------------------------------
                let infoIcon
                let dvrIcon;
                if (item.Panel_Status == 'INACTIVE' && item.DVRStatus == 'DVR LOGIN UNSUCCESSFULL') {
                    dvrIcon = '<i class="bi bi-circle-fill text-danger" title="DVR Offline"></i>';
                    panelIcon = '<i class="bi bi-circle-fill text-danger" title="Panel Offline"></i>';
                }
                else if (item.DVRStatus == 'DVR LOGIN SUCCESSFULL' && item.Panel_Status == 'ACTIVE') {
                    dvrIcon = '<i class="bi bi-circle-fill text-success" title="DVR Online"></i>';
                    panelIcon = '<i class="bi bi-circle-fill text-success" title="Panel Online"></i>';
                }
                else if (item.DVRStatus == 'DVR LOGIN SUCCESSFULL' && item.Panel_Status == 'INACTIVE') {
                    dvrIcon = '<i class="bi bi-circle-fill text-success" title="DVR Online"></i>';
                    panelIcon = '<i class="bi bi-circle-fill text-danger" title="Panel Offline"></i>';
                }
                else if (item.DVRStatus == 'DVR LOGIN UNSUCCESSFULL' && item.Panel_Status == 'ACTIVE') {
                    dvrIcon = '<i class="bi bi-circle-fill text-danger" title="DVR Offline"></i>';
                    panelIcon = '<i class="bi bi-circle-fill text-success" title="Panel Online"></i>';
                }

                infoIcon = '<a href="javascript:void(0);" class="view-dvr-info" data-dvrip="' + (item.dvrip || '') + '" data-clientsite="' + (item.clientsite || '') + '" data-dvrport="' + (item.dvrport || '') + '" data-sitename="' + (item.location || '') + '" style="text-decoration: underline; color:#0d6efd; cursor:pointer;"> Info </a>';
                // --------------------------------------
                // ALTERNATE DVR IP
                // --------------------------------------

                let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

                return [
                    item.srno || "",
                    item.clientsite || "",
                    item.location || "",
                    item.dvrname || "",
                    item.dvrip || "",
                    dvrIcon,
                    panelIcon,
                    item.hodstatus,
                    item.lastloginsucess || "",
                    item.lastpanelsuccess || "",
                    item.lastupdate || "",
                    infoIcon,
                    alternateDvrIp,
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

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}


// Load Table
function loadTableOff() {
    let table = $('#tblDVRDataOffline').DataTable();
    $.ajax({
        url: '/SiteHealthQC/LoadDvrDataOfflineClient_siteQc_MultiDVR?t=' + new Date().getTime(),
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
            tableDataOff = response || [];

            // No data
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            // ==========================================
            // CREATE TABLE ROWS
            // ==========================================

            let rows = response.map(function (item) {

                // --------------------------------------
                // DVR STATUS ICON
                // --------------------------------------
                let infoIcon
                let dvrIcon;
                if (item.dvrstatus === "DVR LOGIN SUCCESSFULL") {
                    dvrIcon = '<i class="bi bi-circle-fill text-success" title="DVR Online"></i>';
                }
                else {
                    dvrIcon = '<i class="bi bi-circle-fill text-danger" title="DVR Offline"></i>';
                }

                // --------------------------------------
                // PANEL STATUS ICON
                // --------------------------------------

                let panelIcon;
                if (item.panelstatus === "ACTIVE") {
                    panelIcon = '<i class="bi bi-circle-fill text-success" title="Panel Online"></i>';
                }
                else {
                    panelIcon = '<i class="bi bi-circle-fill text-danger" title="Panel Offline"></i>';
                }

                infoIcon = '<a href="javascript:void(0);" class="view-dvr-info" data-dvrip="' + (item.dvrip || '') + '" data-clientsite="' + (item.clientsite || '') + '" data-dvrport="' + (item.dvrport || '') + '" data-sitename="' + (item.location || '') + '" style="text-decoration: underline; color:#0d6efd; cursor:pointer;"> Info </a>';

                // --------------------------------------
                // ALTERNATE DVR IP
                // --------------------------------------

                let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

                // --------------------------------------
                // RETURN DATATABLE ROW
                // --------------------------------------

                return [
                    item.srno || "",
                    item.clientsite || "",
                    item.location || "",
                    item.dvrname || "",
                    item.dvrip || "",
                    dvrIcon,
                    panelIcon,
                    item.hodstatus,
                    item.lastloginsucess || "",
                    item.lastpanelsuccess || "",
                    item.lastupdate || "",
                    infoIcon,
                    alternateDvrIp,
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

        error: function () {
            alert("Error loading data");
        },

        complete: function () {
            $("#pageLoader").hide();
        }
    });
}

// ==========================================
// INFO LINK CLICK
// ==========================================

$(document).on("click", ".view-dvr-info", function () {

    let dvrip = $(this).attr("data-dvrip");
    let clientSite = $(this).attr("data-clientsite");
    let dvrport = $(this).attr("data-dvrport");
    let sitename = $(this).attr("data-sitename");

    OpenDvrInfo(dvrip, clientSite, dvrport, sitename);
});

// ==========================================
// OPEN DVR INFO
// ==========================================

function OpenDvrInfo(dvrip, clientSite, dvrport, sitename) {


    // ==========================================
    // OPEN MODAL
    // ==========================================

    let modalElement = document.getElementById("dvrInfoModal");

    let modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    modal.show();

    $("#modalSiteName").text(sitename);

    // ==========================================
    // AJAX CALL
    // ==========================================
    let infoTable = $('#infoTable').DataTable();

    $.ajax({
        url: "/SiteHealthQC/Get_CameraInfoForPanelDashboard",
        type: "GET",
        data: {
            DVRIP: dvrip,
            Client_site: clientSite,
            DVRPORT: dvrport
        },
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
        },
        success: function (response) {
            tableDataModal = response || [];

            if (!response || response.length === 0) {
                return;
            }

            // ==========================================
            // CREATE MODAL TABLE ROWS
            // ==========================================

            let rows = response.map(function (item) {
                return [
                    item.channelno || "",
                    item.lastrecordingdate || "",
                    item.oldestrecordingdate || "",
                    item.daysrec || ""
                ];
            });

            // ==========================================
            // BIND MODAL TABLE
            // ==========================================

            infoTable.clear();
            infoTable.rows.add(rows);
            infoTable.draw(false);
        },
        error: function (xhr) {
            alert("Unable to load DVR information.");
        },
        complete: function () {
            $("#pageLoader").hide();
        }
    });


    $.ajax({
        url: "/SiteHealthQC/LoadDiskSpace",
        type: "GET",
        data: {
            DVRIP: dvrip,
            Client_site: clientSite,
            DVRPORT: dvrport
        },
        beforeSend: function () {
            $("#pageLoader").css("display", "flex");
        },
        success: function (response) {

            if (!response || response.length === 0) {
                return;
            }
            if (!response) {
                $("#modalTotalSpace").text("0");
                $("#modalFreeSpace").text("0");
                $("#modalUsedSpace").text("0");

                return;
            }

            var aryData = response.split("|");
            var TotalSpace = aryData[0] || "0";
            var FreeSpace = aryData[1] || "0";
            var UsedSpace = aryData[2] || "0";

            $("#modalTotalSpace").text(TotalSpace);
            $("#modalFreeSpace").text(FreeSpace);
            $("#modalUsedSpace").text(UsedSpace);
        },
        error: function (xhr) {
            alert("Unable to load DVR information.");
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
            // ALTERNATE DVR IP
            // ==========================================

            let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr. No.": sanitizeExcelValue(item.srno),
                "Client": sanitizeExcelValue(item.clientsite),
                "Site Name": sanitizeExcelValue(item.location),
                "DVR Name": sanitizeExcelValue(item.dvrname),
                "DVR IP": sanitizeExcelValue(item.dvrip),
                "DVR Status": sanitizeExcelValue(dvrIcon),
                "Panel Status": sanitizeExcelValue(panelIcon),
                "HDD Status": sanitizeExcelValue(item.hodstatus),
                "Last DVR Communication": sanitizeExcelValue(item.lastloginsucess),
                "Last Panel Communication": sanitizeExcelValue(item.lastpanelsuccess),
                "Last Scanned": sanitizeExcelValue(item.lastupdate),
                "Alternate DVRIP": sanitizeExcelValue(alternateDvrIp),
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "DRV Online QC");

        XLSX.writeFile(workbook, `DVROnlineQC_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// Generate Excel
$("#excelBtnOff").click(function () {

    if (!tableDataOff || tableDataOff.length === 0) {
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

        const excelData = tableDataOff.map(item => {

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
            // ALTERNATE DVR IP
            // ==========================================

            let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr. No.": sanitizeExcelValue(item.srno),
                "Client": sanitizeExcelValue(item.clientsite),
                "Site Name": sanitizeExcelValue(item.location),
                "DVR Name": sanitizeExcelValue(item.dvrname),
                "DVR IP": sanitizeExcelValue(item.dvrip),
                "DVR Status": sanitizeExcelValue(dvrIcon),
                "Panel Status": sanitizeExcelValue(panelIcon),
                "HDD Status": sanitizeExcelValue(item.hodstatus),
                "Last DVR Communication": sanitizeExcelValue(item.lastloginsucess),
                "Last Panel Communication": sanitizeExcelValue(item.lastpanelsuccess),
                "Last Scanned": sanitizeExcelValue(item.lastupdate),
                "Alternate DVRIP": sanitizeExcelValue(alternateDvrIp),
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "DVROfflineQC");

        XLSX.writeFile(workbook, `DVROfflineQC_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});

// Generate Excel
$("#btnExportCameraExcel").click(function () {

    if (!tableDataModal || tableDataModal.length === 0) {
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

        const excelData = tableDataModal.map(item => ({
            "Channel No.": sanitizeExcelValue(item.channelno),
            "Oldest Recording Date": sanitizeExcelValue(item.lastrecordingdate),
            "Latest Recording Date": sanitizeExcelValue(item.oldestrecordingdate),
            "Day Difference": sanitizeExcelValue(item.daysrec)
        }));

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

        XLSX.utils.book_append_sheet(workbook, worksheet, "InfoQC");

        XLSX.writeFile(workbook, `InfoQC_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});