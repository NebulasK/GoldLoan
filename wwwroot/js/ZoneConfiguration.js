let table;
let ClientName;

$(document).ready(function () {
    loadTable();
});

// New Button
$("#ZoneConfigurationAddBtn").click(function () {
    sessionStorage.removeItem("EditUserCode");
    window.location.href = "/ZoneConfiguration/ZoneConfigurationAddEdit?t=" + new Date().getTime();
});

// Edit Button
function Update(srNo, client, panelModel, panelType, code, panelcode) {
    const params = new URLSearchParams({ id: srNo, client: client, panelModel: panelModel, panelType: panelType, code: code, panelcode: panelcode });
    sessionStorage.setItem("EditUserCode", srNo);
    window.location.href = "/ZoneConfiguration/ZoneConfigurationAddEdit?" + params.toString();
}

// Load Table
function loadTable() {
    let table = $('#ListZoneConfigurationTable').DataTable();

    $.ajax({
        url: '/ZoneConfiguration/GetListZoneConfiguration?t=' + new Date().getTime(),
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
                `<button class="btn btn-sm btn-primary" onclick='Update(${item.srnoheader}, ${JSON.stringify(item.clientsite)}, ${JSON.stringify(item.panelmodel)}, ${JSON.stringify(item.name)}, ${JSON.stringify(item.code)}, ${JSON.stringify(item.panelcode)})'><b>VIEW</b></button>`,
                item.entrydatE1,
                item.clientsite,
                item.paneL_MODEL,
                item.name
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
    btn.html(`<span class="spinner-border spinner-border-sm me-1"></span>Downloading...`);

    setTimeout(() => {
        const excelData = tableData.map(item => ({
            "Entry Date": sanitizeExcelValue(item.entrydatE1),
            "Client Site": sanitizeExcelValue(item.clientsite),
            "Panel Model": sanitizeExcelValue(item.paneL_MODEL),
            "Panel Type": sanitizeExcelValue(item.name)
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
        XLSX.utils.book_append_sheet(workbook, worksheet, "Zone Configuration List");
        XLSX.writeFile(workbook, `ZoneConfiguration_${new Date().toISOString().split('T')[0]}.xlsx`);
        // Restore button
        btn.prop("disabled", false);
        btn.html(originalHtml);
    }, 300);
});