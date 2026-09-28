let table;
let tableData = [];

$(document).ready(function () {

    let savedClient = sessionStorage.getItem("selectedClient");

    if (savedClient) {
        $("#clientDropdown").val(savedClient);
    }

    loadSiteDownReportCountData();
    loadSiteDownReportData();
});


$("#clientDropdown").change(function () {

    sessionStorage.setItem("selectedClient", $(this).val());

    loadSiteDownReportCountData();
    loadSiteDownReportData();
});


function loadSiteDownReportCountData() {

    $.ajax({
        url: '/SiteDownReport/GetSiteDownReportCountData',
        type: 'GET',
        cache: false,
        headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        },

        data:
        {
            clientCode: $("#clientDropdown").val()
        },
        success: function (res) {
            $("#dvrOnline").text(res.dvrOnline);
            $("#dvrOffline").text(res.dvrOffline);
            $("#panelOnline").text(res.panelOnline);
            $("#panelOffline").text(res.panelOffline);
        }
    });
}

function loadSiteDownReportData() {
    let table = $('#SiteDownReportTable').DataTable();
    //console.log($("#clientDropdown").val());
    $.ajax({
        url: '/SiteDownReport/SiteDownReportData?t=' + new Date().getTime(),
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

            //console.log(response);

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.id,
                item.client_Site,
                item.panel_ID,
                item.atmid,
                item.address,
                item.state,
                item.city,
                item.panel_IP,
                item.last_Panel_Success,
                item.panelStatus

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
            "Sr No": sanitizeExcelValue(item.id),
            "Bank Name": sanitizeExcelValue(item.client_Site),
            "Panel Number": sanitizeExcelValue(item.panel_ID),
            "ATM ID": sanitizeExcelValue(item.atmid),
            "Address": sanitizeExcelValue(item.address),
            "State": sanitizeExcelValue(item.state),
            "City": sanitizeExcelValue(item.city),
            "IP": sanitizeExcelValue(item.panel_IP),
            "Last Communication Date": sanitizeExcelValue(item.last_Panel_Success),
            "Status": sanitizeExcelValue(item.panelStatus)
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);

        // Force all worksheet cells to string type
        Object.keys(worksheet).forEach(cell => {

            if (cell.startsWith("!")) {
                return;
            }

            worksheet[cell].t = "s";
        });

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Site Down Report Data");

        XLSX.writeFile(workbook, `SiteDownReportData_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});