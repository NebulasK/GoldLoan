let table;
let ClientName;

$(document).ready(function () {
    loadTable();
    loadCard();
    loadSite();
    loadTableOff();
});


// ==========================================
// CLIENT DROPDOWN CHANGE
// ==========================================
$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    loadCard();
    loadSite();
    loadTable();
    loadTableOff();
});

// ==========================================
// LOAD DASHBOARD CARDS
// ==========================================
function loadCard() {

    $.ajax({
        url: "/SiteHealth/getStatusClient_site_MultiDVR",
        type: "GET",
        data: {
            Client_site: $("#clientDropdown").val()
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

// ==========================================
// LOAD TOTAL SITE COUNT
// ==========================================
function loadSite() {

    $.ajax({
        url: "/SiteHealth/GetTotalSiteCount",
        type: "GET",
        data: {
            Client_site: $("#clientDropdown").val()
        },
        cache: false,
        success: function (res) {
            $("#TotalSite").text(res || "0");
        },
        error: function (xhr) {
            $("#TotalSite").text("0");
        }
    });
}


// Edit Button
function Update(srNo) {
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/ADComment/ADCommentAddEdit?id=" + srNo;
}

// Load Table
function loadTable() {
    let table = $('#ListDVRHealthOnTable').DataTable();
    $.ajax({
        url: '/SiteHealth/LoadDvrDataClient_site_MultiDVR?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            Client_site: $("#clientDropdown").val()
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

                // --------------------------------------
                // HDD STATUS ICON
                // --------------------------------------

                let hddIcon;
                if (item.hodstatus === "Normal") {
                    hddIcon = '<i class="bi bi-circle-fill text-success" title="HDD Normal"></i>';
                }
                else {
                    hddIcon = '<i class="bi bi-circle-fill text-danger" title="HDD Problem"></i>';
                }

                infoIcon = '<a href="javascript:void(0);" class="view-dvr-info" data-dvrip="' + (item.dvrip || '') + '" data-clientsite="' + ($("#clientDropdown").val() || '') + '" data-dvrport="' + (item.dvrport || '') + '" data-sitename="' + (item.location || '') + '" style="text-decoration: underline; color:#0d6efd; cursor:pointer;"> Info </a>';

                // --------------------------------------
                // ALTERNATE DVR IP
                // --------------------------------------

                let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

                // --------------------------------------
                // RETURN DATATABLE ROW
                // --------------------------------------

                return [
                    item.srno || "",
                    item.location || "",
                    item.dvrname || "",
                    item.dvrip || "",
                    dvrIcon,
                    panelIcon,
                    hddIcon,
                    item.lastloginsuccess || "",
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
    let table = $('#ListDVRHealthOffTable').DataTable();
    $.ajax({
        url: '/SiteHealth/LoadDvrDataOfflineClientSite?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
        data: {
            Client_site: $("#clientDropdown").val()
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

                // --------------------------------------
                // HDD STATUS ICON
                // --------------------------------------

                let hddIcon;
                if (item.hodstatus === "Normal") {
                    hddIcon = '<i class="bi bi-circle-fill text-success" title="HDD Normal"></i>';
                }
                else {
                    hddIcon = '<i class="bi bi-circle-fill text-danger" title="HDD Problem"></i>';
                }

                infoIcon = '<a href="javascript:void(0);" class="view-dvr-info" data-dvrip="' + (item.dvrip || '') + '" data-clientsite="' + ($("#clientDropdown").val() || '') + '" data-dvrport="' + (item.dvrport || '') + '" data-sitename="' + (item.location || '') + '" style="text-decoration: underline; color:#0d6efd; cursor:pointer;"> Info </a>';

                // --------------------------------------
                // ALTERNATE DVR IP
                // --------------------------------------

                let alternateDvrIp = item.alternatedvrip == null || item.alternatedvrip === "" ? "-" : item.alternatedvrip;

                // --------------------------------------
                // RETURN DATATABLE ROW
                // --------------------------------------

                return [
                    item.srno || "",
                    item.location || "",
                    item.dvrname || "",
                    item.dvrip || "",
                    dvrIcon,
                    panelIcon,
                    hddIcon,
                    item.lastloginsuccess || "",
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
        url: "/SiteHealth/Get_CameraInfoForPanelDashboard",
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
        url: "/SiteHealth/LoadDiskSpace",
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

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();

        if (            trimmed.startsWith("=") ||            trimmed.startsWith("+") ||            trimmed.startsWith("-") ||            trimmed.startsWith("@")        ) {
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
                dvrIcon = '🟢 Online';
            } else {
                dvrIcon = '🔴 Offline';
            }

            // ==========================================
            // PANEL ICON
            // ==========================================

            let panelIcon;

            if (item.panelstatus === "ACTIVE") {
                panelIcon = '🟢 Online';
            } else {
                panelIcon = '🔴 Offline';
            }

            // ==========================================
            // HDD ICON
            // ==========================================

            let hddIcon;

            if (item.hodstatus === "Normal") {
                hddIcon = '🟢 Online';
            } else {
                hddIcon = '🔴 Offline';
            }

            // ==========================================
            // ALTERNATE DVR IP
            // ==========================================

            let alternateDvrIp =                item.alternatedvrip == null ||                    item.alternatedvrip === ""                    ? "-"                    : item.alternatedvrip;

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr. No.": sanitizeExcelValue(item.srno),
                "Site Name": sanitizeExcelValue(item.location),
                "DVR Name": sanitizeExcelValue(item.dvrname),
                "DVR IP": sanitizeExcelValue(item.dvrip),
                "DVR Status": sanitizeExcelValue(dvrIcon),
                "Panel Status": sanitizeExcelValue(panelIcon),
                "HDD Status": sanitizeExcelValue(hddIcon),
                "Last DVR Communication": sanitizeExcelValue(item.lastloginsuccess),
                "Last Panel Communication": sanitizeExcelValue(item.lastpanelsuccess),
                "Last Scanned": sanitizeExcelValue(item.lastupdate),
                "Alternate DVR IP": sanitizeExcelValue(alternateDvrIp),
                "Current DVR IP": sanitizeExcelValue(item.currentdvrip),
                "Branch Code": sanitizeExcelValue(item.branchcode),
                "State": sanitizeExcelValue(item.statename),
                "Zone": sanitizeExcelValue(item.zone)
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(            workbook,            worksheet,            "DRV Online"        );

        XLSX.writeFile(            workbook,            `DVROnline_${new Date().toISOString().split('T')[0]}.xlsx`        );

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

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();

        if (            trimmed.startsWith("=") ||            trimmed.startsWith("+") ||            trimmed.startsWith("-") ||            trimmed.startsWith("@")        ) {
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
                dvrIcon = '🟢 Online';
            } else {
                dvrIcon = '🔴 Offline';
            }

            // ==========================================
            // PANEL ICON
            // ==========================================

            let panelIcon;

            if (item.panelstatus === "ACTIVE") {
                panelIcon = '🟢 Online';
            } else {
                panelIcon = '🔴 Offline';
            }

            // ==========================================
            // HDD ICON
            // ==========================================

            let hddIcon;

            if (item.hodstatus === "Normal") {
                hddIcon = '🟢 Online';
            } else {
                hddIcon = '🔴 Offline';
            }

            // ==========================================
            // ALTERNATE DVR IP
            // ==========================================

            let alternateDvrIp =                item.alternatedvrip == null ||                    item.alternatedvrip === ""                    ? "-"                    : item.alternatedvrip;

            // ==========================================
            // RETURN EXCEL DATA
            // ==========================================

            return {
                "Sr. No.": sanitizeExcelValue(item.srno),
                "Site Name": sanitizeExcelValue(item.location),
                "DVR Name": sanitizeExcelValue(item.dvrname),
                "DVR IP": sanitizeExcelValue(item.dvrip),
                "DVR Status": sanitizeExcelValue(dvrIcon),
                "Panel Status": sanitizeExcelValue(panelIcon),
                "HDD Status": sanitizeExcelValue(hddIcon),
                "Last DVR Communication": sanitizeExcelValue(item.lastloginsuccess),
                "Last Panel Communication": sanitizeExcelValue(item.lastpanelsuccess),
                "Last Scanned": sanitizeExcelValue(item.lastupdate),
                "Alternate DVR IP": sanitizeExcelValue(alternateDvrIp),
                "Current DVR IP": sanitizeExcelValue(item.currentdvrip),
                "Branch Code": sanitizeExcelValue(item.branchcode),
                "State": sanitizeExcelValue(item.statename),
                "Zone": sanitizeExcelValue(item.zone)
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(            workbook,            worksheet,            "DVROffline"        );
        XLSX.writeFile(            workbook,            `DVROffline_${new Date().toISOString().split('T')[0]}.xlsx`        );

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

    // Excel Formula Injection Protection
    function sanitizeExcelValue(value) {

        if (value === null || value === undefined) {
            return "";
        }

        const str = String(value);
        const trimmed = str.trimStart();
        if (            trimmed.startsWith("=") ||            trimmed.startsWith("+") ||            trimmed.startsWith("-") ||            trimmed.startsWith("@")        ) {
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

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {
            if (cell.startsWith('!')) {
                return;
            }
            worksheet[cell].t = 's';
        });

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(            workbook,            worksheet,            "Info"        );
        XLSX.writeFile(            workbook,            `Info_${new Date().toISOString().split('T')[0]}.xlsx`        );

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});