let table;
let ClientName;

$(document).ready(function () {

    loadTable();
});

// New Button
$("#PanelConfigurationAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/PanelConfiguration/PanelConfigurationAddEdit?t=" + new Date().getTime();
});


// Edit Button
function Update(srNo, client, PanelModelCode, PanelTypeCode, PanelID, SiteName, paneltype) {

    const params = new URLSearchParams({
        id: srNo,
        client: client,
        PanelModelCode: PanelModelCode,
        PanelTypeCode: PanelTypeCode,
        PanelID: PanelID,
        SiteName: SiteName,
        paneltype: paneltype
    });
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/PanelConfiguration/PanelConfigurationAddEdit?" + params.toString();

}

// Load Table
function loadTable() {
    let table = $('#ListPanelConfigurationTable').DataTable();
    $.ajax({
        url: '/PanelConfiguration/GetListPanelConfiguration?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,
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
            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }
            let rows = response.map(item => [
                `<button class="btn btn-sm btn-primary" onclick='Update(${item.srnoheader}, ${JSON.stringify(item.clientsite)}, ${JSON.stringify(item.paneL_MODEL)}, ${JSON.stringify(item.name)}, ${JSON.stringify(item.panelid)}, ${JSON.stringify(item.sitename)}, ${JSON.stringify(item.paneltype)})'><b>VIEW</b></button>`,
                item.entrydatE1,
                item.clientsite,
                item.paneL_MODEL,
                item.name,
                item.panelid,
                item.branchcode,
                item.sitename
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

        const excelData = tableData.map(item => ({
            "Entry Date": sanitizeExcelValue(item.entrydatE1),
            "Client Site": sanitizeExcelValue(item.clientsite),
            "Panel Model": sanitizeExcelValue(item.paneL_MODEL),
            "Panel Type": sanitizeExcelValue(item.name),
            "Panel ID": sanitizeExcelValue(item.panelid),
            "Branch Code": sanitizeExcelValue(item.branchcode),
            "Site Name": sanitizeExcelValue(item.sitename)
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

        XLSX.utils.book_append_sheet(workbook, worksheet, "Panel Configuration List");

        XLSX.writeFile(workbook, `PanelConfiguration_${new Date().toISOString().split('T')[0]}.xlsx`);

        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});
