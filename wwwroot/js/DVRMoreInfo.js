let table;

var clientName = sessionStorage.getItem("MoreInfoClientName");
var status = sessionStorage.getItem("MoreInfoStatus");



$(document).ready(function () {
    let statusText = status == "1" ? "Sites Online" : "Sites Offline";

    $("#headerCN").html(
        '<i class="bi bi-camera-video-' + (status == "1" ? "fill text-success" : "off-fill text-danger") + ' me-2"></i>' + 'DVR Status - ' + clientName
    );

    $("#headerStatus").html(
        '<i class="bi bi-building me-2" style="font-size:25px;"></i> ' + statusText
    );
        
    loadDVRData();

});

function loadDVRData() {
    let table = $('#dvrStatusTable').DataTable();

    $.ajax({
        url: '/Dashboard/GetDVRMoreInfoData?t=' + new Date().getTime(),
        type: 'GET',
        cache: false,

        data: {
            Status: status,
            ClientName: clientName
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

            if (!response || response.length === 0) {
                table.clear().draw();
                return;
            }

            let rows = response.map(item => [
                item.siteName,
                item.atM1ID,
                item.panel_ID,
                item.last_Login_Sucess,
                item.lastUpdate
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
    btn.html(`
        <span class="spinner-border spinner-border-sm me-1"></span>
        Downloading...
    `);

    setTimeout(() => {

        // =====================================================
        // Excel / CSV Formula Injection Protection
        // =====================================================
        function sanitizeExcelValue(value) {

            if (value === null || value === undefined) {
                return "";
            }

            let str = String(value);

            // Remove leading whitespace only for checking
            const trimmed = str.trimStart();

            // Excel formula injection characters
            if (
                trimmed.startsWith("=") ||
                trimmed.startsWith("+") ||
                trimmed.startsWith("-") ||
                trimmed.startsWith("@")
            ) {
                // Force Excel to treat the value as text
                return "'" + str;
            }

            return str;
        }

        // =====================================================
        // Prepare Excel Data
        // =====================================================
        const excelData = tableData.map(item => ({
            "Site Name": sanitizeExcelValue(item.siteName),
            "ATM ID": sanitizeExcelValue(item.atM1ID),
            "Panel ID": sanitizeExcelValue(item.panel_ID),
            "Last Communication": sanitizeExcelValue(item.last_Login_Sucess),
            "Last Scanned": sanitizeExcelValue(item.lastUpdate)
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

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "DVR Status Data"
        );

        // =====================================================
        // Download Excel File
        // =====================================================
        XLSX.writeFile(
            workbook,
            `DVRStatusData_${new Date().toISOString().split("T")[0]}.xlsx`
        );

        // =====================================================
        // Restore Button
        // =====================================================
        btn.prop("disabled", false);
        btn.html(originalHtml);

    }, 300);
});