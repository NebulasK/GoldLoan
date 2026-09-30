
let SensorAlarmGLOB = "";
let PanelStatusGLOB = "";
let SensorOprationReq = false;

$(document).ready(function () {
    let today = new Date().toISOString().split('T')[0];
    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    $("#fromDate").val(today);
    $("#toDate").val(today);

    LoadATMList();
    LoadSiteList();
    LoadPanelList();
});

$("#clientDropdown").change(function () {
    sessionStorage.setItem("selectedClient", $(this).val());
    LoadATMList();
    LoadSiteList();
    LoadPanelList();

});

$("#fromDate, #toDate").change(function () {

    let fromDate = $("#fromDate").val();
    let toDate = $("#toDate").val();

    // Check both dates
    if (!fromDate || !toDate) {
        return;
    }

    // Validate date range
    if (new Date(fromDate) > new Date(toDate)) {
        alert("From Date is bigger than To Date!");
        return;
    }

    loadTable();
});


$("#showBtn").click(function () {
    var fromDate = new Date($("#fromDate").val());
    var toDate = new Date($("#toDate").val());

    if (fromDate > toDate) {
        alert("From Date is bigger than To Date!");
        return false;
    }

    LoadPanelInfo().done(function () {
        // ONLY CHANGE:// Get Panel ID from lblPanelID
        var panelid = $("#lblPanelID").text().trim();
        //console.log("Panel ID from lblPanelID:", panelid);

        if (!panelid) {
            alert("Panel ID not found.");
            return;
        }

        loadTable();

        setTimeout(function () {
            ARMDISARMStatusSite();
        }, 1000);

    });
});

$("#ATMDropDown").change(function () {
    var srno = $(this).val();

    if (srno === "Select") {
        $("#siteDropDown").val("Select").trigger("change.select2");
        $("#PanelDropDown").val("Select").trigger("change.select2");

    } else {

        $("#siteDropDown").val(srno).trigger("change.select2");
        $("#PanelDropDown").val(srno).trigger("change.select2");
    }

});

$("#siteDropDown").change(function () {
    var srno = $(this).val();
    if (srno === "Select") {

        $("#ATMDropDown").val("Select").trigger("change.select2");
        $("#PanelDropDown").val("Select").trigger("change.select2");
    }
    else {
        $("#ATMDropDown").val(srno).trigger("change.select2");
        $("#PanelDropDown").val(srno).trigger("change.select2");
    }
});

function LoadATMList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/QueryTicket/GetATMList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#ATMDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.atmid
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load ATM list.");
        }
    });

}

function LoadSiteList() {

    var clientSite = $("#clientDropdown").val();
    $.ajax({
        url: '/QueryTicket/GetSiteNameList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#siteDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.siteName
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Site list.");
        }
    });
}

function LoadPanelList() {

    var clientSite = $("#clientDropdown").val();

    $.ajax({
        url: '/PanelCommunication/GetPanelList',
        type: 'GET',
        data: {
            clientSite: clientSite
        },
        success: function (response) {

            var ddl = $("#PanelDropDown");
            ddl.empty();

            ddl.append('<option value="0">Select</option>');

            $.each(response, function (i, item) {

                ddl.append(
                    $('<option>', {
                        value: item.srno,
                        text: item.panelid
                    })
                );

            });
        },
        error: function () {
            alert("Unable to load Panel list.");
        }
    });

}

function LoadPanelInfo() {

    var SRNO = $("#PanelDropDown").val();
    var CLIENTSITE = $("#clientDropdown").val();

    return $.ajax({
        url: '/PanelCommunication/GetPanelInfo',
        type: 'GET',
        data: {
            SRNO: SRNO,
            CLIENTSITE: CLIENTSITE
        },
        success: function (response) {

            var SiteData = response[0];
            $("#lblAddress").text(SiteData.address);

            //Panel Data
            $("#lblPanelID").text(SiteData.panelid);
            $("#lblPanelIP").text(SiteData.panelip);
            $("#lblPanelPort").text(SiteData.panelport);
            $("#lblPanelMake").text(SiteData.panelmake);
            $("#lblPanelMacID").text(SiteData.panelmacid);
            $("#lblPanelModel").text(SiteData.panelmodel);
            $("#lblPanelType").text(SiteData.paneltype);
            $("#lblPanelVersion").text(SiteData.panelversion);
            $("#lblCurrentIP").text(SiteData.panelip);
            $("#lblAlternetIP").text(SiteData.panelalternateip);
            var Panelstatus = SiteData.panelstatus;
            $("#lblPanelStatus").text(Panelstatus).removeClass("status-success status-danger");
            if (Panelstatus === "ACTIVE") {
                $("#lblPanelStatus").addClass("status-success");
            } else {
                $("#lblPanelStatus").addClass("status-danger");
            }

        }
    });
}

function ARMDISARMStatusSite() {

    // Show loader when API call starts
    $("#lblArmStatus")
        .removeClass("status-success status-danger")
        .html('<span class="status-loader"></span>');

    $.ajax({
        url: '/PanelDashboard/SiteSensorOprations',
        type: 'POST',
        cache: false,
        data: {
            PanelIP: $("#lblPanelIP").text().trim(),
            PanelPort: $("#lblPanelPort").text().trim(),
            SensorCommand: "ARMDISARMSTATUS",
            PanelID: $("#lblPanelID").text().trim(),
            PanelMacId: $("#lblPanelMacID").text().trim(),
            PanelVersion: $("#lblPanelVersion").text().trim(),
            PanelModel: $("#lblPanelModel").text().trim()
        },
        success: function (response) {

            // Remove loader and show value
            $("#lblArmStatus").empty();

            if (response.success) {

                $("#lblArmStatus")
                    .text(response.message)
                    .removeClass("status-success status-danger");

                if (response.message === "ARM" || response.message === "PARTIAL ARM") {
                    $("#lblArmStatus").addClass("status-success");
                }
                else {
                    $("#lblArmStatus").addClass("status-danger");
                }

            }
            else {

                $("#lblArmStatus")
                    .text("No Reply")
                    .removeClass("status-success")
                    .addClass("status-danger");
            }

        },
        error: function () {

            $("#lblArmStatus")
                .text("Error")
                .removeClass("status-success")
                .addClass("status-danger");

            console.log("Error While Loading ARM Status data");
        }
    });
}

function loadTable() {
    let table = $('#PanelTable').DataTable();

    $.ajax({
        url: '/PanelCommunication/GetPanelCommunicationData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            fromDate: $("#fromDate").val(),
            toDate: $("#toDate").val(),
            panelid: $("#lblPanelID").text().trim(),
            clientName: $("#clientDropdown").val()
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

            let rows = response.map(item => [
                item.srno,
                item.msgf,
                item.type,
                item.zone,
                item.macid,
                item.panelip,
                item.mrd,
                item.message,
                item.panelmodel,
                item.mdt,
                item.alaramcode,
                item.alarmdesc,
                item.rport
            ]);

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

$("#excelBtn").click(function () {

    if (!tableData || tableData.length === 0) {
        alert("No data available.");
        return;
    }

    const btn = $(this);

    // Save original HTML
    const originalHtml = btn.html();

    // Show loading state
    btn.prop("disabled", true);
    btn.html(`        <span class="spinner-border spinner-border-sm me-1"></span>        Downloading...    `);

    setTimeout(() => {

        // =====================================================
        // Excel / CSV Formula Injection Protection
        // =====================================================
        function sanitizeExcelValue(value) {

            if (value === null || value === undefined) {
                return "";
            }

            const str = String(value);

            // Check after removing leading whitespace
            const trimmed = str.trimStart();

            // Prevent Excel from interpreting the value as a formula
            if (trimmed.startsWith("=") || trimmed.startsWith("+") || trimmed.startsWith("-") || trimmed.startsWith("@")) {
                // Prefix with apostrophe so Excel treats it as text
                return "'" + str;
            }

            return str;
        }

        // =====================================================
        // Prepare Excel Data
        // =====================================================
        const excelData = tableData.map(item => ({
            "SR No": sanitizeExcelValue(item.srno),
            "Msg From": sanitizeExcelValue(item.msgf),
            "Type": sanitizeExcelValue(item.type),
            "Zone": sanitizeExcelValue(item.zone),
            "Mac ID": sanitizeExcelValue(item.macid),
            "Panel IP": sanitizeExcelValue(item.panelip),
            "Msg Received Date": sanitizeExcelValue(item.mrd),
            "Message": sanitizeExcelValue(item.message),
            "Panel Model": sanitizeExcelValue(item.panelmodel),
            "Message  DateTime": sanitizeExcelValue(item.mdt),
            "Alarm Code": sanitizeExcelValue(item.alaramcode),
            "Alarm Desc": sanitizeExcelValue(item.alarmdesc),
            "Receive  Port": sanitizeExcelValue(item.rport)
        }));

        // =====================================================
        // Create Worksheet
        // =====================================================
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // =====================================================
        // Force all worksheet cells to TEXT
        // =====================================================
        Object.keys(worksheet).forEach(cell => {

            // Skip SheetJS metadata
            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        // =====================================================
        // Create Workbook
        // =====================================================
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Panel Communication Data");

        // =====================================================
        // Download Excel File
        // =====================================================
        XLSX.writeFile(workbook, `PanelCommunicationData_${new Date().toISOString().split("T")[0]}.xlsx`);

        // =====================================================
        // Restore Button
        // =====================================================
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
